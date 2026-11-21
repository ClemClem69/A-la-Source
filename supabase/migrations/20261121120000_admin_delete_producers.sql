DROP POLICY IF EXISTS "admin_delete_producers" ON producers;
CREATE POLICY "admin_delete_producers" ON producers FOR DELETE
  TO authenticated
  USING (user_role() = 'admin');
