import os
import argparse
import torch
import torch.nn as nn
import torch.optim as optim
from torch.optim.lr_scheduler import CosineAnnealingLR
import numpy as np
import random

from utils.dataset import prepare_dataset
from utils.metrics import AverageMeter, compute_classification_metrics
from utils.visualization import plot_training_curves
from models.resnet_baseline import resnet18_baseline
from models.resnet_cbam import resnet18_cbam
from models.resnet_se import resnet18_se


def set_seed(seed=42):
    torch.manual_seed(seed)
    torch.cuda.manual_seed_all(seed)
    np.random.seed(seed)
    random.seed(seed)
    torch.backends.cudnn.deterministic = True
    torch.backends.cudnn.benchmark = False


def train_one_epoch(model, loader, criterion, optimizer, device):
    model.train()
    losses = AverageMeter()
    correct, total = 0, 0

    for inputs, targets in loader:
        inputs, targets = inputs.to(device), targets.to(device)
        optimizer.zero_grad()
        outputs = model(inputs)
        loss = criterion(outputs, targets)
        loss.backward()
        optimizer.step()

        losses.update(loss.item(), inputs.size(0))
        _, predicted = outputs.max(1)
        total += targets.size(0)
        correct += predicted.eq(targets).sum().item()

    accuracy = 100.0 * correct / total
    return losses.avg, accuracy


def validate(model, loader, criterion, device):
    model.eval()
    losses = AverageMeter()
    correct, total = 0, 0

    with torch.no_grad():
        for inputs, targets in loader:
            inputs, targets = inputs.to(device), targets.to(device)
            outputs = model(inputs)
            loss = criterion(outputs, targets)

            losses.update(loss.item(), inputs.size(0))
            _, predicted = outputs.max(1)
            total += targets.size(0)
            correct += predicted.eq(targets).sum().item()

    accuracy = 100.0 * correct / total
    return losses.avg, accuracy


def main():
    parser = argparse.ArgumentParser(description="Train EuroSAT classification model")
    parser.add_argument("--model", type=str, default="cbam", choices=["baseline", "se", "cbam"],
                        help="Model architecture to train")
    parser.add_argument("--epochs", type=int, default=100, help="Number of epochs")
    parser.add_argument("--batch_size", type=int, default=64, help="Batch size")
    parser.add_argument("--lr", type=float, default=0.001, help="Initial learning rate")
    parser.add_argument("--weight_decay", type=float, default=1e-4, help="Weight decay")
    parser.add_argument("--data_root", type=str, default="./data", help="Dataset root directory")
    parser.add_argument("--output_dir", type=str, default="./output", help="Output directory")
    parser.add_argument("--seed", type=int, default=42, help="Random seed")
    parser.add_argument("--resume", type=str, default=None, help="Resume from checkpoint")
    args = parser.parse_args()

    set_seed(args.seed)
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    print(f"Using device: {device}")

    output_dir = os.path.join(args.output_dir, args.model)
    os.makedirs(output_dir, exist_ok=True)

    train_loader, val_loader = prepare_dataset(
        data_root=args.data_root,
        val_split=0.2,
        batch_size=args.batch_size,
    )

    if args.model == "baseline":
        model = resnet18_baseline(num_classes=10, pretrained=True)
        print("Model: ResNet18 Baseline")
    elif args.model == "se":
        model = resnet18_se(num_classes=10, pretrained=True)
        print("Model: ResNet18 + SE")
    elif args.model == "cbam":
        model = resnet18_cbam(num_classes=10, pretrained=True)
        print("Model: ResNet18 + CBAM")

    model = model.to(device)
    criterion = nn.CrossEntropyLoss()
    optimizer = optim.AdamW(model.parameters(), lr=args.lr, weight_decay=args.weight_decay)
    scheduler = CosineAnnealingLR(optimizer, T_max=args.epochs)

    start_epoch = 0
    best_acc = 0.0
    train_losses, val_losses = [], []
    train_accs, val_accs = [], []

    if args.resume:
        checkpoint = torch.load(args.resume, map_location=device)
        model.load_state_dict(checkpoint["model_state_dict"])
        optimizer.load_state_dict(checkpoint["optimizer_state_dict"])
        start_epoch = checkpoint["epoch"] + 1
        best_acc = checkpoint.get("best_acc", 0.0)
        print(f"Resumed from epoch {start_epoch}")

    for epoch in range(start_epoch, args.epochs):
        train_loss, train_acc = train_one_epoch(model, train_loader, criterion, optimizer, device)
        val_loss, val_acc = validate(model, val_loader, criterion, device)
        scheduler.step()

        train_losses.append(train_loss)
        val_losses.append(val_loss)
        train_accs.append(train_acc)
        val_accs.append(val_acc)

        print(f"Epoch [{epoch + 1}/{args.epochs}] "
              f"Train Loss: {train_loss:.4f}, Train Acc: {train_acc:.2f}% | "
              f"Val Loss: {val_loss:.4f}, Val Acc: {val_acc:.2f}%")

        if val_acc > best_acc:
            best_acc = val_acc
            torch.save({
                "epoch": epoch,
                "model_state_dict": model.state_dict(),
                "optimizer_state_dict": optimizer.state_dict(),
                "best_acc": best_acc,
                "model_name": args.model,
            }, os.path.join(output_dir, "best_model.pth"))
            print(f"  -> New best model saved! (Acc: {best_acc:.2f}%)")

    torch.save({
        "epoch": args.epochs - 1,
        "model_state_dict": model.state_dict(),
        "optimizer_state_dict": optimizer.state_dict(),
        "best_acc": best_acc,
        "model_name": args.model,
    }, os.path.join(output_dir, "last_model.pth"))

    plot_training_curves(
        train_losses, val_losses, train_accs, val_accs,
        save_path=os.path.join(output_dir, "training_curves.png"),
    )

    print(f"\nTraining completed! Best validation accuracy: {best_acc:.2f}%")
    print(f"Results saved to {output_dir}")


if __name__ == "__main__":
    main()
