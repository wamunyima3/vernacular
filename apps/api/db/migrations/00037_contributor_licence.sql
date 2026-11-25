-- The dataset licence is decided: CC BY 4.0 (P0-OUT-08, 25 November 2026).
-- Contributors agree to publish under it, so the register row their work
-- cites now grants every use CC BY 4.0 allows.

-- +goose Up
UPDATE sources
SET licence = 'CC BY 4.0 (contributor agreement)',
    allowed_uses = '{redistribute,derive,commercial,train}',
    notes = 'Contributors agree to publish under CC BY 4.0, the dataset licence. Each item records its author.'
WHERE kind = 'contributor' AND name = 'Community contributors';

-- +goose Down
UPDATE sources
SET licence = 'Contributor agreement (draft): published under the dataset licence',
    allowed_uses = '{}',
    notes = 'Set licence and allowed uses once the dataset licence is decided. Each item records its author.'
WHERE kind = 'contributor' AND name = 'Community contributors';
