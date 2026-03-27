#!/usr/bin/env python3
"""Train both ML models for AgriAdvisor"""

import sys
from pathlib import Path

# Add parent directory to path
sys.path.insert(0, str(Path(__file__).parent))

from crop_model import train_crop_model
from fertilizer_model import train_fertilizer_model

def main():
    print("\n" + "#"*60)
    print("#" + " "*58 + "#")
    print("#" + " "*15 + "AgriAdvisor ML Training" + " "*20 + "#")
    print("#" + " "*58 + "#")
    print("#"*60 + "\n")
    
    try:
        # Train crop model
        train_crop_model()
        
        # Train fertilizer model
        train_fertilizer_model()
        
        print("\n" + "="*60)
        print("SUCCESS: All models trained successfully!")
        print("Models saved in /app/ml/models/")
        print("="*60 + "\n")
        
    except Exception as e:
        print(f"\nERROR: Training failed - {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)

if __name__ == "__main__":
    main()