exports.shorthands = undefined;

exports.up = (pgm) => {
  pgm.sql(`
    INSERT INTO products (name, price) VALUES
      ('키보드', 89000),
      ('무선 마우스', 39000),
      ('모니터', 320000),
      ('헤드셋', 75000),
      ('웹캠', 54000),
      ('스피커', 68000),
      ('USB 허브', 22000),
      ('노트북 거치대', 31000),
      ('마우스 패드', 9000),
      ('외장 SSD', 145000);
  `);
};

exports.down = (pgm) => {
  pgm.sql(`
    DELETE FROM products
    WHERE name IN ('키보드', '무선 마우스', '모니터', '헤드셋', '웹캠',
                   '스피커', 'USB 허브', '노트북 거치대', '마우스 패드', '외장 SSD');
  `);
};
