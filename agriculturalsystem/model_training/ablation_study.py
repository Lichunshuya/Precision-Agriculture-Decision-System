import os
import argparse
import json
import torch
import torch.nn as nn
import torch.optim as optim
from torch.optim.lr_scheduler import CosineAnnealingLR
import numpy as np

from train import set_seed, train_one_epoch, validate
from utils.dataset import prepare_dataset
from utils.metrics import compute_classification_metrics
from utils.visualization import plot_training_curves, plot_ablation_results, plot_parameter_comparison
from models.resnet_baseline import resnet18_baseline
from models.resnet_cbam import resnet18_cbam
from models.resnet_se import resnet18_se


def count_parameters(model):
    trainable = sum(p.numel() for p in model.parameters() if p.requires_grad)
    total = sum(p.numel() for p in model.parameters())
    return trainable, total


def train_model(model_name, epochs, batch_size, lr, weight_decay, data_root, output_dir, seed, device):
    print(f"\n{'=' * 60}")
    print(f"Training {model_name}...")
    print(f"{'=' * 60}")

    model_dir = os.path.join(output_dir, model_name)
    os.makedirs(model_dir, exist_ok=True)

    train_loader, val_loader = prepare_dataset(
        data_root=data_root,
        val_split=0.2,
        batch_size=batch_size,
    )

    if model_name == "baseline":
        model = resnet18_baseline(num_classes=10, pretrained=True)
    elif model_name == "se":
        model = resnet18_se(num_classes=10, pretrained=True)
    elif model_name == "cbam":
        model = resnet18_cbam(num_classes=10, pretrained=True)
    model = model.to(device)

    trainable_params, total_params = count_parameters(model)
    print(f"Trainable params: {trainable_params:,} | Total params: {total_params:,}")

    criterion = nn.CrossEntropyLoss()
    optimizer = optim.AdamW(model.parameters(), lr=lr, weight_decay=weight_decay)
    scheduler = CosineAnnealingLR(optimizer, T_max=epochs)

    best_acc = 0.0
    train_losses, val_losses = [], []
    train_accs, val_accs = [], []

    for epoch in range(epochs):
        train_loss, train_acc = train_one_epoch(model, train_loader, criterion, optimizer, device)
        val_loss, val_acc = validate(model, val_loader, criterion, device)
        scheduler.step()

        train_losses.append(train_loss)
        val_losses.append(val_loss)
        train_accs.append(train_acc)
        val_accs.append(val_acc)

        print(f"[{model_name}] Epoch [{epoch + 1}/{epochs}] "
              f"Train Loss: {train_loss:.4f}, Train Acc: {train_acc:.2f}% | "
              f"Val Loss: {val_loss:.4f}, Val Acc: {val_acc:.2f}%")

        if val_acc > best_acc:
            best_acc = val_acc
            torch.save({
                "epoch": epoch,
                "model_state_dict": model.state_dict(),
                "optimizer_state_dict": optimizer.state_dict(),
                "best_acc": best_acc,
                "model_name": model_name,
            }, os.path.join(model_dir, "best_model.pth"))

    torch.save({
        "epoch": epochs - 1,
        "model_state_dict": model.state_dict(),
        "optimizer_state_dict": optimizer.state_dict(),
        "best_acc": best_acc,
        "model_name": model_name,
    }, os.path.join(model_dir, "last_model.pth"))

    plot_training_curves(
        train_losses, val_losses, train_accs, val_accs,
        save_path=os.path.join(model_dir, "training_curves.png"),
    )

    return {
        "model_name": model_name,
        "best_val_acc": best_acc,
        "trainable_params": trainable_params,
        "total_params": total_params,
    }


def main():
    parser = argparse.ArgumentParser(description="Ablation Study: Baseline vs SE vs CBAM")
    parser.add_argument("--epochs", type=int, default=100, help="Number of epochs per model")
    parser.add_argument("--batch_size", type=int, default=64, help="Batch size")
    parser.add_argument("--lr", type=float, default=0.001, help="Initial learning rate")
    parser.add_argument("--weight_decay", type=float, default=1e-4, help="Weight decay")
    parser.add_argument("--data_root", type=str, default="./data", help="Dataset root directory")
    parser.add_argument("--output_dir", type=str, default="./output", help="Output directory")
    parser.add_argument("--seed", type=int, default=42, help="Random seed")
    parser.add_argument("--models", type=str, nargs="+",
                        default=["baseline", "se", "cbam"],
                        help="Models to include in ablation study")
    args = parser.parse_args()

    set_seed(args.seed)
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    print(f"Using device: {device}")
    os.makedirs(args.output_dir, exist_ok=True)

    results = []
    for model_name in args.models:
        result = train_model(
            model_name=model_name,
            epochs=args.epochs,
            batch_size=args.batch_size,
            lr=args.lr,
            weight_decay=args.weight_decay,
            data_root=args.data_root,
            output_dir=args.output_dir,
            seed=args.seed,
            device=device,
        )
        results.append(result)

    print(f"\n{'=' * 60}")
    print("Ablation Study Results")
    print(f"{'=' * 60}")
    print(f"{'Model':<12} {'Params (M)':<12} {'Val Acc (%)':<15}")
    print("-" * 40)
    for r in results:
        params_m = r["trainable_params"] / 1_000_000
        print(f"{r['model_name']:<12} {params_m:<12.3f} {r['best_val_acc']:<15.2f}")

    results_path = os.path.join(args.output_dir, "ablation_results.json")
    with open(results_path, "w") as f:
        json.dump(results, f, indent=2)
    print(f"\nResults saved to {results_path}")

    model_names = [r["model_name"] for r in results]
    accuracies = [r["best_val_acc"] for r in results]
    param_counts = [r["trainable_params"] / 1_000_000 for r in results]

    plot_ablation_results(
        model_names, accuracies, param_counts,
        save_path=os.path.join(args.output_dir, "ablation_comparison.png"),
    )

    plot_parameter_comparison(
        model_names, accuracies, param_counts,
        save_path=os.path.join(args.output_dir, "param_vs_accuracy.png"),
    )

    best_idx = int(np.argmax(accuracies))
    print(f"\nBest model: {results[best_idx]['model_name']} "
          f"with {accuracies[best_idx]:.2f}% validation accuracy")


if __name__ == "__main__":
    main()
