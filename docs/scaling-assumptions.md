# Scaling Model Assumptions

The estimator targets utilisation below 100% to leave capacity headroom.

instancesNeeded = max(minInstances, ceil(requestRate / (instanceCapacity * targetUtilisation)))

Check that request rate and capacity use the same unit, utilisation is in (0, 1], minimum instances are applied, and the result is rounded upward. Treat the estimate as a planning aid, not a provider billing quote.