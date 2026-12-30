exports.shorthands = undefined;

exports.up = (pgm) => {
  pgm.sql(`
    -- 회원이 가진 포인트 (0보다 작아질 수 없음)
    ALTER TABLE users ADD COLUMN points INTEGER NOT NULL DEFAULT 0 CHECK (points >= 0);
  `);
};

exports.down = (pgm) => {
  pgm.sql('ALTER TABLE users DROP COLUMN points');
};
