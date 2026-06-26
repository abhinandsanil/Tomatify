import torch
import torch.nn as nn
import timm
from torchvision import models

class EfficientNetB2_Swin(nn.Module):
    def __init__(self, num_classes=10):
        super().__init__()

        # EfficientNetB2 branch
        self.backbone = models.efficientnet_b2(
            weights=models.EfficientNet_B2_Weights.IMAGENET1K_V1
        )
        self.backbone.classifier = nn.Identity()

        # Swin Transformer branch
        self.swin = timm.create_model(
            'swin_tiny_patch4_window7_224',
            pretrained=True,
            num_classes=0
        )

        # Fusion classifier
        self.classifier = nn.Sequential(
            nn.Linear(1408 + 768, 512),
            nn.BatchNorm1d(512),
            nn.ReLU(inplace=True),
            nn.Dropout(0.5),

            nn.Linear(512, 256),
            nn.BatchNorm1d(256),
            nn.ReLU(inplace=True),
            nn.Dropout(0.4),

            nn.Linear(256, num_classes)
        )

    def forward(self, x):
        eff_features = self.backbone(x)
        swin_features = self.swin(x)

        features = torch.cat(
            [eff_features, swin_features],
            dim=1
        )

        return self.classifier(features)