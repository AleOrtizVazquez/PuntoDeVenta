--liquibase formatted sql

--changeset renata:003-productos-demo context:demo
with nuevos as (
    insert into productos (sku, nombre, categoria, precio, costo, existencia, stock_minimo) values
        ('PEL-001', 'Oso de peluche café 30 cm',     'PEL', 349, 180, 8,  3),
        ('PEL-002', 'Conejo blanco orejas largas',   'PEL', 289, 140, 5,  3),
        ('TAZ-001', 'Taza “Te quiero” cerámica',     'TAZ', 149, 65,  14, 3),
        ('TAZ-002', 'Taza mágica cambia de color',   'TAZ', 199, 90,  6,  3),
        ('GLO-001', 'Globo metálico corazón',        'GLO', 59,  22,  40, 3),
        ('GLO-002', 'Globo “Feliz cumpleaños”',      'GLO', 69,  25,  30, 3),
        ('FLO-001', 'Ramo de 12 rosas rojas',        'FLO', 599, 320, 4,  3),
        ('FLO-002', 'Girasol en maceta',             'FLO', 259, 120, 2,  3),
        ('JOY-001', 'Pulsera de plata con dije',     'JOY', 459, 210, 7,  3),
        ('TAR-001', 'Tarjeta de felicitación',       'TAR', 45,  15,  50, 3),
        ('VEL-001', 'Vela aromática vainilla',       'VEL', 179, 75,  9,  3),
        ('DUL-001', 'Caja de chocolates surtidos',   'DUL', 229, 120, 12, 3)
    returning id, existencia
)
insert into movimientos_inventario (producto_id, tipo, cantidad, existencia)
select id, 'ALTA', existencia, existencia from nuevos;
