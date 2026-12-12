--liquibase formatted sql

--changeset renata:002-categorias
insert into categorias (codigo, nombre, color, orden) values
    ('PEL', 'Peluches',   '#c2185b', 1),
    ('TAZ', 'Tazas',      '#6a4c93', 2),
    ('GLO', 'Globos',     '#e63946', 3),
    ('FLO', 'Flores',     '#2a9d8f', 4),
    ('JOY', 'Joyería',    '#b08900', 5),
    ('TAR', 'Tarjetas',   '#1d6fa5', 6),
    ('VEL', 'Velas',      '#d97706', 7),
    ('DUL', 'Dulces',     '#db2777', 8),
    ('DEC', 'Decoración', '#4d7c0f', 9),
    ('OTR', 'Otros',      '#57534e', 10);
