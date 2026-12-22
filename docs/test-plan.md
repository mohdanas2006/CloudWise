# Test Plan

Calculation tests should cover zero traffic, below-capacity traffic, exact boundaries, just-above-boundary traffic, and minimum instances.

Validation should reject negative request rates, non-positive capacity, and utilisation outside (0, 1].

UI checks should cover loading, empty, error, and populated states. Run tests and a production build before merging.