import torch
import torch.nn as nn
import numpy as np
from typing import Tuple

class FloodRiskLSTM(nn.Module):
    """
    Production-grade LSTM Network for predicting flood risk probability.
    Takes a sequence of historical data to predict future flood probability.
    
    Input features expected (per time step):
    - Rainfall (mm)
    - River Water Level (m)
    - Soil Moisture Index (0-1)
    - Elevation (constant normalized value)
    """
    def __init__(self, input_dim: int = 4, hidden_dim: int = 64, num_layers: int = 2, dropout: float = 0.2):
        super(FloodRiskLSTM, self).__init__()
        self.input_dim = input_dim
        self.hidden_dim = hidden_dim
        self.num_layers = num_layers
        
        # LSTM for processing time-series meteorological data
        self.lstm = nn.LSTM(
            input_size=input_dim,
            hidden_size=hidden_dim,
            num_layers=num_layers,
            batch_first=True,
            dropout=dropout if num_layers > 1 else 0
        )
        
        # Fully connected layers for calculating final risk score
        self.fc1 = nn.Linear(hidden_dim, 32)
        self.relu = nn.ReLU()
        self.dropout = nn.Dropout(dropout)
        self.fc2 = nn.Linear(32, 1)
        
        # Sigmoid to output a probability between 0 and 1
        self.sigmoid = nn.Sigmoid()

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        """
        Forward pass.
        :param x: Tensor of shape (batch_size, sequence_length, input_dim)
        :return: Tensor of shape (batch_size, 1) representing flood probability
        """
        # Initialize hidden state and cell state (defaults to zeros if not provided)
        # We let PyTorch handle this internally if h_0/c_0 are not provided
        lstm_out, _ = self.lstm(x)
        
        # Take the output of the last time step
        last_time_step_out = lstm_out[:, -1, :]
        
        # Pass through dense layers
        out = self.fc1(last_time_step_out)
        out = self.relu(out)
        out = self.dropout(out)
        out = self.fc2(out)
        
        # Calculate final probability [0.0, 1.0]
        risk_prob = self.sigmoid(out)
        return risk_prob

    def explain_prediction(self, input_tensor: torch.Tensor):
        """
        Production stub: Integration with SHAP or Integrated Gradients
        Used to provide interpretability for the model's prediction API.
        """
        # In a real environment, we'd use captum (IntegratedGradients) here:
        # ig = IntegratedGradients(self)
        # attributions, delta = ig.attribute(input_tensor, target=0, return_convergence_delta=True)
        # return attributions
        pass

# Example Usage & Smoke Test
if __name__ == "__main__":
    # Create the model
    model = FloodRiskLSTM()
    model.eval()
    
    # Simulate a single grid batch (batch_size=1, seq_len=24 hours, input_dim=4 features)
    # High rainfall, high river level, saturated soil
    dummy_input = torch.rand((1, 24, 4))
    
    with torch.no_grad():
        risk_score = model(dummy_input)
        print(f"Simulated Flood Risk Probability: {risk_score.item() * 100:.2f}%")
