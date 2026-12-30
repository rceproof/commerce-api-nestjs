exports.shorthands = undefined;

exports.up = (pgm) => {
  pgm.sql(`
    -- 무엇으로 결제했는지 (비어 있으면 아직 결제 안 함)
    ALTER TABLE orders ADD COLUMN payment_method VARCHAR(10) CHECK (payment_method IN ('point', 'card'));
  `);
};

exports.down = (pgm) => {
  pgm.sql('ALTER TABLE orders DROP COLUMN payment_method');
};
