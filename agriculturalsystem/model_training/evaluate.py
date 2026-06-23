import os
import argparse
import json
import torch
import torch.nn as nn
import numpy as np
from sklearn.metrics import classification_report

from utils.dataset import prepare_test_dataset, get_data_transforms
from utils.metrics import compute_classification_metrics
from utils.visualization import plot_confusion_matrix
from models.resnet_baseline import resnet18_baseline
from models.resnet_cbam import resnet18_cbam
from models.resnet_se import resnet18_se

EUROSAT_CLASSES = [
    "AnnualCrop", "Forest", "HerbaceousVegetation", "Highway",
    "Industrial", "Pasture", "PermanentCrop", "Residential",
    "River", "SeaLake",
]


def load_model(model_name, checkpoint_path, device):
    if model_name == "baseline":
        model = resnet18_baseline(num_classes=10, pretrained=False)
    elif model_name == "se":
        model = resnet18_se(num_classes=10, pretrained=False)
    elif model_name == "cbam":
        model = resnet18_cbam(num_classes=10, pretrained=False)

    checkpoint = torch.load(checkpoint_path, map_location=device)
    model.load_state_dict(checkpoint["model_state_dict"])
    model = model.to(device)
    model.eval()
    print(f"Loaded {model_name} from {checkpoint_path}")
    print(f"  Best validation accuracy: {checkpoint.get('best_acc', 'N/A'):.2f}%")
    return model


def evaluate(model, test_loader, device):
    all_preds = []
    all_targets = []
    all_probs = []

    with torch.no_grad():
        for inputs, targets in test_loader:
            inputs, targets = inputs.to(device), targets.to(device)
            outputs = model(inputs)
            probs = torch.softmax(outputs, dim=1)

            all_preds.extend(outputs.argmax(dim=1).cpu().numpy())
            all_targets.extend(targets.cpu().numpy())
            all_probs.extend(probs.cpu().numpy())

    all_preds = np.array(all_preds)
    all_targets = np.array(all_targets)
    all_probs = np.array(all_probs)

    metrics = compute_classification_metrics(all_targets, all_preds, all_probs)

    return metrics, all_targets, all_preds


def main():
    parser = argparse.ArgumentParser(description="Evaluate trained EuroSAT model")
    parser.add_argument("--model", type=str, required=True,
                        choices=["baseline", "se", "cbam"],
                        help="Model architecture")
    parser.add_argument("--checkpoint", type=str, required=True,
                        help="Path to model checkpoint (.pth)")
    parser.add_argument("--data_root", type=str, default="./data",
                        help="Dataset root directory")
    parser.add_argument("--batch_size", type=int, default=64,
                        help="Batch size")
    parser.add_argument("--output_dir", type=str, default="./output/evaluation",
                        help="Output directory for evaluation results")
    args = parser.parse_args()

    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    print(f"Using device: {device}")
    os.makedirs(args.output_dir, exist_ok=True)

    model = load_model(args.model, args.checkpoint, device)
    test_loader = prepare_test_dataset(
        data_root=args.data_root,
        batch_size=args.batch_size,
    )

    metrics, targets, preds = evaluate(model, test_loader, device)

    print(f"\n{'=' * 60}")
    print(f"Evaluation Results for {args.model}")
    print(f"{'=' * 60}")
    print(f"Accuracy:  {metrics['accuracy']:.2f}%")
    print(f"Precision: {metrics['precision']:.4f}")
    print(f"Recall:    {metrics['recall']:.4f}")
    print(f"F1-Score:  {metrics['f1']:.4f}")

    print(f"\nClassification Report:")
    print(f"{'=' * 60}")
    report = classification_report(
        targets, preds,
        target_names=EUROSAT_CLASSES[:metrics['confusion_matrix'].shape[0]],
        digits=4,
    )
    print(report)

    report_path = os.path.join(args.output_dir, f"{args.model}_classification_report.txt")
    with open(report_path, "w") as f:
        f.write(f"Evaluation Results for {args.model}\n")
        f.write(f"{'=' * 60}\n")
        f.write(f"Accuracy:  {metrics['accuracy']:.2f}%\n")
        f.write(f"Precision: {metrics['precision']:.4f}\n")
        f.write(f"Recall:    {metrics['recall']:.4f}\n")
        f.write(f"F1-Score:  {metrics['f1']:.4f}\n\n")
        f.write(report)
    print(f"Report saved to {report_path}")

    metrics_summary = {k: v for k, v in metrics.items() if k != "confusion_matrix"}
    metrics_summary_path = os.path.join(args.output_dir, f"{args.model}_metrics.json")
    with open(metrics_summary_path, "w") as f:
        json.dump(metrics_summary, f, indent=2)
    print(f"Metrics saved to {metrics_summary_path}")

    plot_confusion_matrix(
        metrics["confusion_matrix"],
        class_names=EUROSAT_CLASSES[:metrics['confusion_matrix'].shape[0]],
        save_path=os.path.join(args.output_dir, f"{args.model}_confusion_matrix.png"),
    )
    print(f"Confusion matrix saved to {args.output_dir}/{args.model}_confusion_matrix.png")


if __name__ == "__main__":
    main()
