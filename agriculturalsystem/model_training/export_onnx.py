import os
import argparse
import torch
import numpy as np

from models.resnet_baseline import resnet18_baseline
from models.resnet_cbam import resnet18_cbam
from models.resnet_se import resnet18_se


def export_to_onnx(model, dummy_input, save_path, model_name):
    torch.onnx.export(
        model,
        dummy_input,
        save_path,
        export_params=True,
        opset_version=17,
        do_constant_folding=True,
        input_names=["input"],
        output_names=["output"],
        dynamic_axes={
            "input": {0: "batch_size"},
            "output": {0: "batch_size"},
        },
    )
    print(f"Exported {model_name} -> {save_path}")


def verify_onnx(onnx_path, dummy_input):
    try:
        import onnx
        import onnxruntime as ort

        onnx_model = onnx.load(onnx_path)
        onnx.checker.check_model(onnx_model)
        print(f"ONNX check passed for {onnx_path}")

        session = ort.InferenceSession(onnx_path)
        input_name = session.get_inputs()[0].name
        output_name = session.get_outputs()[0].name

        ort_inputs = {input_name: dummy_input.numpy()}
        ort_outputs = session.run([output_name], ort_inputs)

        probs = torch.softmax(torch.from_numpy(ort_outputs[0]), dim=1)
        pred_class = probs.argmax(dim=1).item()
        confidence = probs.max().item()

        print(f"ONNX inference result: class={pred_class}, confidence={confidence:.4f}")
        return True

    except ImportError:
        print("Warning: onnx/onnxruntime not installed. Skipping verification.")
        return False
    except Exception as e:
        print(f"ONNX verification failed: {e}")
        return False


def main():
    parser = argparse.ArgumentParser(description="Export trained model to ONNX")
    parser.add_argument("--model", type=str, required=True,
                        choices=["baseline", "se", "cbam"],
                        help="Model architecture")
    parser.add_argument("--checkpoint", type=str, required=True,
                        help="Path to model checkpoint (.pth)")
    parser.add_argument("--output", type=str, default=None,
                        help="Output ONNX file path")
    parser.add_argument("--verify", action="store_true", default=True,
                        help="Verify exported ONNX model")
    parser.add_argument("--num_classes", type=int, default=10,
                        help="Number of output classes")
    args = parser.parse_args()

    device = torch.device("cpu")

    if args.model == "baseline":
        model = resnet18_baseline(num_classes=args.num_classes, pretrained=False)
    elif args.model == "se":
        model = resnet18_se(num_classes=args.num_classes, pretrained=False)
    elif args.model == "cbam":
        model = resnet18_cbam(num_classes=args.num_classes, pretrained=False)

    checkpoint = torch.load(args.checkpoint, map_location=device)
    model.load_state_dict(checkpoint["model_state_dict"])
    model.eval()

    best_acc = checkpoint.get("best_acc", "N/A")
    print(f"Loaded {args.model} (best val acc: {best_acc:.2f}%)")

    dummy_input = torch.randn(1, 3, 64, 64)

    if args.output is None:
        os.makedirs("./exported_models", exist_ok=True)
        output_path = f"./exported_models/{args.model}_eurosat.onnx"
    else:
        output_path = args.output

    export_to_onnx(model, dummy_input, output_path, args.model)

    if args.verify:
        verify_onnx(output_path, dummy_input)

    print(f"\nExport complete! Model saved to: {os.path.abspath(output_path)}")
    print(f"You can now copy this file to:")
    print(f"  ../agriculturalsystem/src/main/resources/models/")


if __name__ == "__main__":
    main()
