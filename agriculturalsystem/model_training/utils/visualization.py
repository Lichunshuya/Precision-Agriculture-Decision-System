import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import seaborn as sns
import numpy as np
import os


EUROCAT_CLASSES = [
    "AnnualCrop", "Forest", "HerbaceousVegetation", "Highway",
    "Industrial", "Pasture", "PermanentCrop", "Residential",
    "River", "SeaLake",
]


def plot_confusion_matrix(cm, save_path="confusion_matrix.png", class_names=None):
    if class_names is None:
        class_names = EUROCAT_CLASSES

    plt.figure(figsize=(12, 10))
    sns.heatmap(
        cm, annot=True, fmt="d", cmap="Blues",
        xticklabels=class_names, yticklabels=class_names,
    )
    plt.title("Confusion Matrix")
    plt.ylabel("True Label")
    plt.xlabel("Predicted Label")
    plt.tight_layout()
    plt.savefig(save_path, dpi=150)
    plt.close()
    print(f"Confusion matrix saved to {save_path}")


def plot_training_curves(train_losses, val_losses, train_accs, val_accs, save_path="training_curves.png"):
    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(14, 5))

    ax1.plot(train_losses, label="Train Loss", marker="o", markersize=3)
    ax1.plot(val_losses, label="Val Loss", marker="s", markersize=3)
    ax1.set_xlabel("Epoch")
    ax1.set_ylabel("Loss")
    ax1.set_title("Loss Curves")
    ax1.legend()
    ax1.grid(True, alpha=0.3)

    ax2.plot(train_accs, label="Train Accuracy", marker="o", markersize=3)
    ax2.plot(val_accs, label="Val Accuracy", marker="s", markersize=3)
    ax2.set_xlabel("Epoch")
    ax2.set_ylabel("Accuracy (%)")
    ax2.set_title("Accuracy Curves")
    ax2.legend()
    ax2.grid(True, alpha=0.3)

    plt.tight_layout()
    plt.savefig(save_path, dpi=150)
    plt.close()
    print(f"Training curves saved to {save_path}")


def plot_ablation_results(ablation_results, save_path="ablation_results.png"):
    model_names = list(ablation_results.keys())
    metrics = ["accuracy", "precision", "recall", "f1_score"]

    x = np.arange(len(model_names))
    width = 0.2

    fig, ax = plt.subplots(figsize=(12, 6))
    colors = ["#2E7D32", "#1565C0", "#FF8F00", "#C62828"]

    for i, metric in enumerate(metrics):
        values = [ablation_results[m][metric] * 100 for m in model_names]
        bars = ax.bar(x + i * width, values, width, label=metric.capitalize(), color=colors[i])
        for bar, v in zip(bars, values):
            ax.text(bar.get_x() + bar.get_width() / 2, bar.get_height() + 0.5,
                    f"{v:.1f}%", ha="center", va="bottom", fontsize=9)

    ax.set_xlabel("Model")
    ax.set_ylabel("Score (%)")
    ax.set_title("Ablation Study Results")
    ax.set_xticks(x + width * 1.5)
    ax.set_xticklabels(model_names, fontsize=10)
    ax.legend(loc="lower right")
    ax.set_ylim(0, 105)
    ax.grid(True, axis="y", alpha=0.3)

    plt.tight_layout()
    plt.savefig(save_path, dpi=150)
    plt.close()
    print(f"Ablation results saved to {save_path}")


def plot_parameter_comparison(ablation_results, save_path="parameter_comparison.png"):
    model_names = list(ablation_results.keys())
    params = [ablation_results[m].get("params_m", 0) for m in model_names]
    accs = [ablation_results[m]["accuracy"] * 100 for m in model_names]

    fig, ax1 = plt.subplots(figsize=(10, 5))

    color1 = "#2E7D32"
    bars = ax1.bar(model_names, params, color=color1, alpha=0.7, label="Params (M)")
    ax1.set_ylabel("Parameters (Millions)", color=color1)
    ax1.tick_params(axis="y", labelcolor=color1)
    for bar, v in zip(bars, params):
        ax1.text(bar.get_x() + bar.get_width() / 2, bar.get_height() + 0.02,
                 f"{v:.2f}M", ha="center", va="bottom", fontsize=10)

    ax2 = ax1.twinx()
    color2 = "#1565C0"
    ax2.plot(model_names, accs, marker="o", color=color2, linewidth=2, markersize=8, label="Accuracy (%)")
    ax2.set_ylabel("Accuracy (%)", color=color2)
    ax2.tick_params(axis="y", labelcolor=color2)
    for i, v in enumerate(accs):
        ax2.text(i, v + 0.5, f"{v:.1f}%", ha="center", color=color2, fontsize=10)

    plt.title("Parameter Efficiency Comparison")
    fig.tight_layout()
    plt.savefig(save_path, dpi=150)
    plt.close()
    print(f"Parameter comparison saved to {save_path}")
