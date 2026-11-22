CREATE OR REPLACE FUNCTION public.record_audit_event()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  actor uuid := auth.uid();
BEGIN
  IF TG_TABLE_NAME = 'profiles' THEN
    IF TG_OP = 'INSERT' THEN
      INSERT INTO public.audit_events (event_type, entity_type, entity_id, actor_id, title, details)
      VALUES ('account_created', 'account', NEW.id, actor, 'Création d’un compte',
        jsonb_build_object('email', NEW.email, 'role', NEW.role, 'name', NEW.full_name));
    ELSIF TG_OP = 'DELETE' THEN
      INSERT INTO public.audit_events (event_type, entity_type, entity_id, actor_id, title, details)
      VALUES ('account_deleted', 'account', OLD.id, actor, 'Suppression d’un compte',
        jsonb_build_object('email', OLD.email, 'role', OLD.role, 'name', OLD.full_name));
    END IF;
  ELSIF TG_TABLE_NAME = 'producers' THEN
    IF TG_OP = 'INSERT' THEN
      INSERT INTO public.audit_events (event_type, entity_type, entity_id, actor_id, title, details)
      VALUES ('producer_created', 'producer', NEW.id, actor, 'Création d’un compte producteur',
        jsonb_build_object('company_name', NEW.company_name, 'user_id', NEW.user_id));
    ELSIF TG_OP = 'UPDATE' THEN
      IF OLD.status IS DISTINCT FROM NEW.status THEN
        INSERT INTO public.audit_events (event_type, entity_type, entity_id, actor_id, title, details)
        VALUES ('producer_status_changed', 'producer', NEW.id, actor, 'Modification du statut producteur',
          jsonb_build_object('company_name', NEW.company_name, 'old_status', OLD.status, 'new_status', NEW.status));
      END IF;
    END IF;
  ELSIF TG_TABLE_NAME = 'products' THEN
    IF TG_OP = 'INSERT' THEN
      INSERT INTO public.audit_events (event_type, entity_type, entity_id, actor_id, title, details)
      VALUES ('product_created', 'product', NEW.id, actor, 'Mise en ligne d’un article',
        jsonb_build_object('name', NEW.name, 'producer_id', NEW.producer_id, 'is_active', NEW.is_active));
    ELSIF TG_OP = 'UPDATE' THEN
      IF OLD.is_active IS DISTINCT FROM NEW.is_active THEN
        INSERT INTO public.audit_events (event_type, entity_type, entity_id, actor_id, title, details)
        VALUES ('product_visibility_changed', 'product', NEW.id, actor,
          CASE WHEN NEW.is_active THEN 'Mise en ligne d’un article' ELSE 'Retrait d’un article' END,
          jsonb_build_object('name', NEW.name, 'old_is_active', OLD.is_active, 'new_is_active', NEW.is_active));
      END IF;
    ELSIF TG_OP = 'DELETE' THEN
      INSERT INTO public.audit_events (event_type, entity_type, entity_id, actor_id, title, details)
      VALUES ('product_deleted', 'product', OLD.id, actor, 'Suppression d’un article',
        jsonb_build_object('name', OLD.name, 'producer_id', OLD.producer_id));
    END IF;
  ELSIF TG_TABLE_NAME = 'orders' THEN
    IF TG_OP = 'INSERT' THEN
      INSERT INTO public.audit_events (event_type, entity_type, entity_id, actor_id, title, details)
      VALUES ('sale_created', 'order', NEW.id, actor, 'Vente réalisée',
        jsonb_build_object('consumer_id', NEW.consumer_id, 'total', NEW.total, 'status', NEW.status));
    ELSIF TG_OP = 'UPDATE' THEN
      IF OLD.status IS DISTINCT FROM NEW.status THEN
        INSERT INTO public.audit_events (event_type, entity_type, entity_id, actor_id, title, details)
        VALUES ('sale_status_changed', 'order', NEW.id, actor, 'Statut d’une vente modifié',
          jsonb_build_object('old_status', OLD.status, 'new_status', NEW.status, 'total', NEW.total));
      END IF;
    END IF;
  END IF;

  IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
  RETURN NEW;
END;
$$;
