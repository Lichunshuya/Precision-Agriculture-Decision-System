import torch.nn as nn
from torchvision.models import resnet18, ResNet18_Weights


def resnet18_baseline(num_classes=10, pretrained=True):
    if pretrained:
        model = resnet18(weights=ResNet18_Weights.IMAGENET1K_V1)
    else:
        model = resnet18(weights=None)
    in_features = model.fc.in_features
    model.fc = nn.Linear(in_features, num_classes)
    model.conv1 = nn.Conv2d(3, 64, kernel_size=3, stride=1, padding=1, bias=False)
    model.bn1 = nn.BatchNorm2d(64)
    model.maxpool = nn.Identity()
    return model
