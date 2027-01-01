exports.shorthands = undefined;

exports.up = (pgm) => {
  pgm.sql(`
    -- 포인트 충전 (카드로 결제하고 승인되면 포인트를 더해줌)
    CREATE TABLE point_charges (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users (id),
      order_uid UUID NOT NULL UNIQUE DEFAULT gen_random_uuid(),
      amount INTEGER NOT NULL CHECK (amount > 0),
      status VARCHAR(20) NOT NULL DEFAULT 'ready' CHECK (status IN ('ready', 'done', 'failed')),
      payment_key VARCHAR(200) UNIQUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `);
};

exports.down = (pgm) => {
  pgm.sql('DROP TABLE point_charges');
};
