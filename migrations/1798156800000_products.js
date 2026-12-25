exports.shorthands = undefined;

exports.up = (pgm) => {
  pgm.sql(`
    CREATE TABLE products (
      id SERIAL PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      price INTEGER NOT NULL
    );

    INSERT INTO products (name, price) VALUES ('노트북', 1200000), ('마우스', 25000);
  `);
};

exports.down = (pgm) => {
  pgm.sql('DROP TABLE products');
};
