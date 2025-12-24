/*
  # Update Payment Amount Default
  
  Updates the default payment amount from $1 to $2.50 (2500000 in USDC base units).
*/

ALTER TABLE payment_transactions 
ALTER COLUMN amount SET DEFAULT '2500000';
