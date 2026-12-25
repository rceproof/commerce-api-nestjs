exports.shorthands = undefined;

exports.up = (pgm) => {
  pgm.sql(`
    CREATE TABLE users (
      id SERIAL PRIMARY KEY,
      email VARCHAR(255) NOT NULL,
      password VARCHAR(255) NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );

    -- 대소문자만 다른 이메일도 같은 이메일로 보고 막음
    CREATE UNIQUE INDEX users_email_lower_idx ON users (lower(email));
  `);
};

exports.down = (pgm) => {
  pgm.sql('DROP TABLE users');
};
