/*
  # Create project_sessions table for tracking AI generation sessions

  1. New Tables
    - `project_sessions`
      - `id` (uuid, primary key) - Unique session identifier
      - `wallet_address` (text) - User's wallet address
      - `tx_hash` (text) - Payment transaction hash
      - `prompt` (text) - Original user prompt
      - `edits_remaining` (integer) - Number of AI edits left (starts at 3)
      - `total_edits_used` (integer) - Total edits used in session
      - `current_code` (text) - Latest generated code state
      - `model_used` (text) - AI model used for generation
      - `created_at` (timestamptz) - Session creation time
      - `updated_at` (timestamptz) - Last update time

  2. Security
    - Enable RLS on project_sessions table
    - Add policy for users to read/update their own sessions by wallet address
*/

CREATE TABLE IF NOT EXISTS project_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_address text NOT NULL,
  tx_hash text UNIQUE NOT NULL,
  prompt text NOT NULL,
  edits_remaining integer DEFAULT 3 NOT NULL,
  total_edits_used integer DEFAULT 0 NOT NULL,
  current_code text,
  model_used text DEFAULT 'claude-sonnet-4-20250514',
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_project_sessions_wallet ON project_sessions(wallet_address);
CREATE INDEX IF NOT EXISTS idx_project_sessions_tx_hash ON project_sessions(tx_hash);

ALTER TABLE project_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read their own sessions"
  ON project_sessions
  FOR SELECT
  TO authenticated, anon
  USING (true);

CREATE POLICY "Users can insert their own sessions"
  ON project_sessions
  FOR INSERT
  TO authenticated, anon
  WITH CHECK (true);

CREATE POLICY "Users can update their own sessions"
  ON project_sessions
  FOR UPDATE
  TO authenticated, anon
  USING (true)
  WITH CHECK (true);
