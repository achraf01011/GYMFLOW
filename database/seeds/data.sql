-- Safe, repeatable starter catalogue. No users or personal data are seeded.
INSERT INTO subscription_plans (id, name, duration_days, price, currency, active)
VALUES
    ('40000000-0000-4000-8000-000000000001', 'Fitness mensuel', 30, 300.00, 'MAD', TRUE),
    ('40000000-0000-4000-8000-000000000002', 'Fitness + piscine trimestriel', 90, 1200.00, 'MAD', TRUE)
ON CONFLICT (id) DO NOTHING;

INSERT INTO plan_features (plan_id, feature)
SELECT seed.plan_id, seed.feature
FROM (VALUES
    ('40000000-0000-4000-8000-000000000001'::UUID, 'Accès salle'),
    ('40000000-0000-4000-8000-000000000001'::UUID, 'Cours collectifs'),
    ('40000000-0000-4000-8000-000000000002'::UUID, 'Accès salle'),
    ('40000000-0000-4000-8000-000000000002'::UUID, 'Cours collectifs'),
    ('40000000-0000-4000-8000-000000000002'::UUID, 'Piscine')
) AS seed(plan_id, feature)
WHERE NOT EXISTS (
    SELECT 1
    FROM plan_features existing
    WHERE existing.plan_id = seed.plan_id AND existing.feature = seed.feature
);
