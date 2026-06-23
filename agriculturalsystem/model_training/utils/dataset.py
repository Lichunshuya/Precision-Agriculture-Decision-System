import os
import torch
from torch.utils.data import Dataset, DataLoader, random_split
from torchvision import datasets, transforms
from torchvision.datasets import EuroSAT


def get_data_transforms():
    train_transform = transforms.Compose([
        transforms.RandomHorizontalFlip(p=0.5),
        transforms.RandomVerticalFlip(p=0.3),
        transforms.RandomRotation(15),
        transforms.ColorJitter(brightness=0.15, contrast=0.15),
        transforms.ToTensor(),
        transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]),
    ])

    eval_transform = transforms.Compose([
        transforms.ToTensor(),
        transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]),
    ])

    return train_transform, eval_transform


def prepare_dataset(data_root: str = "./data", val_split: float = 0.2, batch_size: int = 64):
    train_transform, eval_transform = get_data_transforms()

    full_dataset = EuroSAT(
        root=data_root,
        transform=eval_transform,
        download=True,
    )

    train_size = int((1 - val_split) * len(full_dataset))
    val_size = len(full_dataset) - train_size
    train_indices, val_indices = random_split(
        range(len(full_dataset)), [train_size, val_size],
        generator=torch.Generator().manual_seed(42),
    )

    train_dataset = EuroSAT(root=data_root, transform=train_transform, download=True)
    val_dataset = EuroSAT(root=data_root, transform=eval_transform, download=True)

    from torch.utils.data import Subset
    train_dataset = Subset(train_dataset, train_indices)
    val_dataset = Subset(val_dataset, val_indices)

    train_loader = DataLoader(train_dataset, batch_size=batch_size, shuffle=True, num_workers=2)
    val_loader = DataLoader(val_dataset, batch_size=batch_size, shuffle=False, num_workers=2)

    return train_loader, val_loader


def prepare_test_dataset(data_root: str = "./data", batch_size: int = 64):
    _, eval_transform = get_data_transforms()

    test_dataset = EuroSAT(
        root=data_root,
        transform=eval_transform,
        download=True,
    )

    test_loader = DataLoader(test_dataset, batch_size=batch_size, shuffle=False, num_workers=2)
    return test_loader
