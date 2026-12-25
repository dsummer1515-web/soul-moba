const GAME_DATA = {
  maps: {
    emerald: {
      id: 'emerald',
      name: 'Изумрудная Чаща',
      desc: 'Классическая симметричная арена с большим лесом, цепочками кустов и логовом Лорда в верхней котловине.',
      theme: { bg: '#1a3326', tile: '#203d2e', road: '#3b4252', bush: 'rgba(20, 75, 42, 0.85)' }
    },
    ruins: {
      id: 'ruins',
      name: 'Руины Забытых Королей',
      desc: 'Узкие лесные проходы для рывков сквозь стены, Лорд в центре карты и 2 алтаря телепортации между Топом и Ботом.',
      theme: { bg: '#232733', tile: '#2a2f3d', road: '#4a5568', bush: 'rgba(34, 84, 61, 0.85)' }
    },
    shadow: {
      id: 'shadow',
      name: 'Царство Теней',
      desc: 'Гигантский лабиринт между Топом и Мидом, сплошные гряды кустов, 4 теневых разлома сквозь стены и Алтарь двойников.',
      theme: { bg: '#171324', tile: '#1e1930', road: '#2d3142', bush: 'rgba(68, 34, 98, 0.85)' }
    }
  },

  runeModules: Array.of(
    { id: 'mod_spd',  name: 'Руна Скорости',   stat: 'spdPct',   val: 0.05, label: '+5% Скорость бега' },
    { id: 'mod_cdr',  name: 'Руна Потока',     stat: 'cdr',      val: 0.05, label: '+5% Сокращение КД' },
    { id: 'mod_hp',   name: 'Руна Живучести',  stat: 'hp',       val: 450,  label: '+450 Макс. ХП' },
    { id: 'mod_dr',   name: 'Руна Брони',      stat: 'dr',       val: 0.04, label: '+4% Снижение урона' },
    { id: 'mod_vamp', name: 'Руна Вампиризма', stat: 'vamp',     val: 0.04, label: '+4% Вампиризм' },
    { id: 'mod_aspd', name: 'Руна Натиска',    stat: 'atkSpd',   val: 0.06, label: '+6% Скорость атаки' },
    { id: 'mod_sdmg', name: 'Руна Чародея',    stat: 'skillDmg', val: 0.04, label: '+4% Урон навыков' }
  ),

  roleRuneCaps: {
    'Убийца':    { spdPct: 0.15, cdr: 0.10, hp: 300,  dr: 0.02, vamp: 0.08, atkSpd: 0.10, skillDmg: 0.08 },
    'Танк':      { spdPct: 0.02, cdr: 0.08, hp: 1350, dr: 0.12, vamp: 0.05, atkSpd: 0.03, skillDmg: 0.04 },
    'Маг':       { spdPct: 0.05, cdr: 0.15, hp: 450,  dr: 0.02, vamp: 0.03, atkSpd: 0.02, skillDmg: 0.12 },
    'Стрелок':   { spdPct: 0.06, cdr: 0.06, hp: 300,  dr: 0.02, vamp: 0.08, atkSpd: 0.18, skillDmg: 0.04 },
    'Поддержка': { spdPct: 0.08, cdr: 0.15, hp: 600,  dr: 0.06, vamp: 0.03, atkSpd: 0.02, skillDmg: 0.04 },
    'Боец':      { spdPct: 0.03, cdr: 0.08, hp: 900,  dr: 0.04, vamp: 0.12, atkSpd: 0.08, skillDmg: 0.06 },
    'Рыцарь':    { spdPct: 0.03, cdr: 0.06, hp: 900,  dr: 0.10, vamp: 0.10, atkSpd: 0.06, skillDmg: 0.06 }
  },

  heroes: {
niki: {
      id: 'niki', name: 'Ники', role: 'Поддержка', lane: 'bot', isJungler: false,
      hp: 4800, speed: 155, atk: 140, atkRange: 180, atkCd: 0.9,
      skills: Array.of(
        { name: '1н: Волна отпора', desc: 'Отталкивает ближайших врагов на 50 ур.', cd: 20, aim: 'circle', type: 'aoe_push', dmg: 50, radius: 135 },
        { name: '2н: Круг исцеления', desc: 'Лечит союзников на 250 хп и замедляет врагов на 1с.', cd: 25, aim: 'point', type: 'aoe_heal_slow', heal: 250, slow: 0.35, slowDur: 1, radius: 150, range: 260 },
        { name: '3н: Стазис и Рывок', desc: 'Станит всех на 3с, затем +20% бег и ск. атаки союзникам на 10с.', cd: 60, aim: 'point', type: 'stasis_buff', stunDur: 3, buffDur: 10, buffVal: 0.20, radius: 165, range: 280 },
        { name: 'Ульт: Благословение', desc: 'Лечит всех союзников на карте на 500 хп.', cd: 180, aim: 'instant', type: 'global_heal', heal: 500 }
      )
    },
    pilo: {
      id: 'pilo', name: 'Пило', role: 'Поддержка', lane: 'bot', isJungler: false,
      hp: 4600, speed: 160, atk: 135, atkRange: 185, atkCd: 0.9,
      skills: Array.of(
        { name: '1н: Эгида', desc: 'Щит на союзника (-30% урона на 3с).', cd: 30, aim: 'point', type: 'ally_shield', dr: 0.30, dur: 3, radius: 110, range: 320 },
        { name: '2н: Попутный ветер', desc: 'Ускоряет бег союзников рядом на 5% на 5с.', cd: 40, aim: 'circle', type: 'aoe_speed', spdBonus: 0.05, dur: 5, radius: 220 },
        { name: '3н: Бастион команды', desc: 'Глобальный щит всем союзникам (-90% урона на 2с).', cd: 120, aim: 'instant', type: 'global_shield', dr: 0.90, dur: 2 },
        { name: 'Ульт: Усиление мощи', desc: 'Повышает союзнику урон на 10% на 10с.', cd: 240, aim: 'point', type: 'ally_dmg', dmgBonus: 0.10, dur: 10, radius: 110, range: 340 }
      )
    },
    zon: {
      id: 'zon', name: 'Зон', role: 'Танк', lane: 'bot', isJungler: false,
      hp: 7600, speed: 140, atk: 160, atkRange: 75, atkCd: 1.0,
      skills: Array.of(
        { name: '1н: Тяжёлый удар', desc: 'Замедляет на 3с и наносит 30 ур.', cd: 30, aim: 'line', type: 'cone_slow', dmg: 30, slow: 0.4, slowDur: 3, radius: 135, range: 150 },
        { name: '2н: Сотрясение', desc: 'Массовое замедление на 1с и 350 ур.', cd: 50, aim: 'circle', type: 'aoe_dmg_slow', dmg: 350, slow: 0.5, slowDur: 1, radius: 170 },
        { name: '3н: Метка прорыва', desc: 'Станит на 2с и даёт союзникам +20% урона по целям в зоне.', cd: 80, aim: 'point', type: 'aoe_stun_vuln', stunDur: 2, vuln: 0.20, vulnDur: 4, radius: 155, range: 240 },
        { name: 'Ульт: Несокрушимый', desc: 'Станит врагов на 5с и даёт союзникам щит -30% урона на 2с.', cd: 240, aim: 'circle', type: 'ult_zon', stunDur: 5, dr: 0.30, shieldDur: 2, radius: 210 }
      )
    },
    runo: {
      id: 'runo', name: 'Руно', role: 'Боец', lane: 'top', isJungler: false,
      hp: 5900, speed: 155, atk: 210, atkRange: 80, atkCd: 0.85,
      skills: Array.of(
        { name: '1н: Сокрушение', desc: 'Удар перед собой на 500 ур.', cd: 40, aim: 'line', type: 'slash', dmg: 500, radius: 120, range: 130 },
        { name: '2н: Двойной выпад', desc: 'Два рывка по 600 ур. с замедлением на 0.2с.', cd: 60, aim: 'line', type: 'multi_dash', dashes: 2, dmg: 600, slow: 0.4, slowDur: 0.2, dist: 150, range: 280 },
        { name: '3н: Дальний натиск', desc: 'Дальний рывок (1000 ур.) и -20% ск. атаки врага на 3с.', cd: 120, aim: 'line', type: 'dash_debuff', dmg: 1000, debuffAtkSpd: 0.20, dur: 3, dist: 260, range: 260 },
        { name: 'Ульт: Ярость берсерка', desc: 'Прыжок в зону (200 ур., замедление 10% на 4с) +40% урона атак на 5с.', cd: 200, aim: 'point', type: 'leap_buff', dmg: 200, slow: 0.10, slowDur: 4, atkBonus: 0.40, buffDur: 5, radius: 150, range: 240 }
      )
    },
        don: {
      id: 'don', name: 'Дон', role: 'Боец', lane: 'top', isJungler: false,
      hp: 5700, speed: 160, atk: 200, atkRange: 80, atkCd: 0.85,
      skills: Array.of(
        { name: '1н: Короткий выпад', desc: 'Быстрый рывок на 400 ур. при попадании.', cd: 30, aim: 'line', type: 'dash', dmg: 400, dist: 140, range: 140 },
        { name: '2н: Боевой транс', desc: 'На 5с: +10% урон атак, +5% урон навыков, +2% бег.', cd: 65, aim: 'instant', type: 'self_buff', atkBonus: 0.10, skillBonus: 0.05, spdBonus: 0.02, dur: 5 },
        { name: '3н: Таран', desc: 'Рывок со станом 0.8с и 1200 ур.', cd: 180, aim: 'line', type: 'dash_stun', dmg: 1200, stunDur: 0.8, dist: 190, range: 190 },
        { name: 'Ульт: Тройной танец', desc: '3 рывка: 1-й замедляет 20% (1с), 2-й бьёт 2000 ур., 3-й насквозь 500 ур.', cd: 250, aim: 'line', type: 'don_ult', dist: 150, range: 320 }
      )
    },
    shido: {
      id: 'shido', name: 'Шидо', role: 'Убийца', lane: 'jungle', isJungler: true,
      hp: 4600, speed: 170, atk: 230, atkRange: 75, atkCd: 0.75,
      skills: Array.of(
        { name: '1н: Теневой клинок', desc: 'Наносит 1000 ур. и даёт неуязвимость на 0.8с.', cd: 55, aim: 'circle', type: 'invuln_strike', dmg: 1000, invulnDur: 0.8, radius: 115 },
        { name: '2н: Метка смерти', desc: 'Два рывка по 1500 ур. с метками на 2с (+10% урона Шидо).', cd: 100, aim: 'line', type: 'shido_marks', dashes: 2, dmg: 1500, markDur: 2, markBonus: 0.10, dist: 100, range: 100 },
        { name: '3н: Тень кустов', desc: 'В кустах лечит 200 хп и даёт инвиз на 5с (+10% урона первой атаки).', cd: 60, aim: 'instant', type: 'bush_stealth', heal: 200, stealthDur: 5, ambushBonus: 0.10 },
        { name: '4н: Теневой шаг', desc: 'Рывок на среднюю дистанцию (проходит сквозь стены).', cd: 120, aim: 'line', type: 'dash', dmg: 0, dist: 220, range: 220 },
        { name: 'Ульт: Абсолютный разрез', desc: 'Широкий рывок (-30% входящего урона) на 5000 ур.', cd: 300, aim: 'line', type: 'shido_ult', dmg: 5000, dr: 0.30, dist: 200, range: 200 }
      )
    },
    win: {
      id: 'win', name: 'Вин', role: 'Стрелок', lane: 'bot', isJungler: false,
      hp: 4400, speed: 160, atk: 240, atkRange: 275, atkCd: 0.75,
      skills: Array.of(
        { name: '1н: Беглый огонь', desc: 'Ускоряет скорость атаки на 20% на 2с.', cd: 60, aim: 'instant', type: 'atk_spd_buff', bonus: 0.20, dur: 2 },
        { name: '2н: Разрывной снаряд', desc: 'Выстрел по площади: 400 ур. и замедление 0.5с.', cd: 55, aim: 'point', type: 'aoe_shot', dmg: 400, slow: 0.4, slowDur: 0.5, radius: 115, range: 340 },
        { name: '3н: Тройной залп', desc: 'Три быстрых выстрела по 500 ур. каждый.', cd: 120, aim: 'line', type: 'triple_shot', dmg: 500, count: 3, range: 350 },
        { name: 'Ульт: Орбитальный шквал', desc: 'Урон по средней области 5с на 2500 ур.', cd: 240, aim: 'point', type: 'zone_dot', totalDmg: 2500, dur: 5, radius: 165, range: 360 }
      )
    },
    ares: {
      id: 'ares', name: 'Арес', role: 'Рыцарь', lane: 'top', isJungler: false,
      hp: 6500, speed: 155, atk: 195, atkRange: 85, atkCd: 0.85,
      skills: Array.of(
        { name: '1н: Рассечение чести', desc: 'Удар мечом: 450 ур. и замедление 25% на 1.5с.', cd: 25, aim: 'line', type: 'cone_slow', dmg: 450, slow: 0.25, slowDur: 1.5, radius: 130, range: 140 },
        { name: '2н: Бастион щита', desc: 'Снижает входящий урон на 60% на 2.5с и наносит 300 ур.', cd: 45, aim: 'circle', type: 'shield_bash', dr: 0.60, dur: 2.5, dmg: 300, radius: 115 },
        { name: '3н: Выпад дуэлянта', desc: 'Рывок 750 ур. Попадание по герою режет КД вдвое.', cd: 70, aim: 'line', type: 'duel_dash', dmg: 750, dist: 200, range: 200 },
        { name: 'Ульт: Арена клятвы', desc: '1200 ур. в круге, блокирует рывки врагов +25% ск. атаки и защиты на 5с.', cd: 210, aim: 'circle', type: 'ares_ult', dmg: 1200, dur: 5, radius: 180 }
      )
    },
    vex: {
      id: 'vex', name: 'Векс', role: 'Маг', lane: 'mid', isJungler: false,
      hp: 4500, speed: 155, atk: 150, atkRange: 250, atkCd: 0.85,
      skills: Array.of(
        { name: '1н: Теневой шар', desc: 'Запускает сгусток тьмы на 480 ур.', cd: 22, aim: 'line', type: 'skillshot', dmg: 480, range: 350 },
        { name: '2н: Грави-поле', desc: 'Стягивает врагов в точку и замедляет на 30% на 2с.', cd: 55, aim: 'point', type: 'aoe_dmg_slow', dmg: 220, slow: 0.30, slowDur: 2, radius: 150, range: 320 },
        { name: '3н: Астральный сдвиг', desc: 'Телепорт на короткую дистанцию + щит 400 хп.', cd: 85, aim: 'line', type: 'dash', dmg: 0, dist: 180, range: 180 },
        { name: 'Ульт: Чёрная дыра', desc: 'Наносит 2200 ур. за 3с в зоне и замедляет на 40%.', cd: 220, aim: 'point', type: 'zone_dot', totalDmg: 2200, dur: 3, radius: 170, range: 340 }
      )
    },
    ignis: {
      id: 'ignis', name: 'Игнис', role: 'Маг', lane: 'mid', isJungler: false,
      hp: 4450, speed: 155, atk: 150, atkRange: 250, atkCd: 0.85,
      skills: Array.of(
        { name: '1н: Огненный веер', desc: 'Волна пламени на 520 ур.', cd: 20, aim: 'line', type: 'slash', dmg: 520, radius: 140, range: 220 },
        { name: '2н: Огненный столб', desc: 'Взрыв в выбранной точке на 650 ур.', cd: 45, aim: 'point', type: 'aoe_shot', dmg: 650, slow: 0.2, slowDur: 0.5, radius: 125, range: 340 },
        { name: '3н: Кольцо пламени', desc: 'Отталкивает врагов вокруг на 250 ур. и даёт +15% бега на 3с.', cd: 70, aim: 'circle', type: 'aoe_push', dmg: 250, radius: 145 },
        { name: 'Ульт: Метеоритный дождь', desc: 'Обстрел области метеорами 4с на 2700 ур.', cd: 210, aim: 'point', type: 'zone_dot', totalDmg: 2700, dur: 4, radius: 180, range: 360 }
      )
    },
    lira: {
      id: 'lira', name: 'Лира', role: 'Маг', lane: 'mid', isJungler: false,
      hp: 4500, speed: 155, atk: 145, atkRange: 255, atkCd: 0.85,
      skills: Array.of(
        { name: '1н: Ледяная стрела', desc: '380 ур. и замедление 35% на 2с.', cd: 18, aim: 'line', type: 'cone_slow', dmg: 380, slow: 0.35, slowDur: 2, radius: 110, range: 320 },
        { name: '2н: Ледяная тюрьма', desc: 'Замораживает врагов в точке на 1.8с и наносит 300 ур.', cd: 60, aim: 'point', type: 'aoe_stun_vuln', stunDur: 1.8, vuln: 0.10, vulnDur: 2, radius: 115, range: 310 },
        { name: '3н: Ледяной шаг', desc: 'Ускоряет бег на 20% на 4с.', cd: 65, aim: 'instant', type: 'self_buff', atkBonus: 0, skillBonus: 0.05, spdBonus: 0.20, dur: 4 },
        { name: 'Ульт: Абсолютный ноль', desc: '1800 ур. в круге и заморозка врагов на 2.2с.', cd: 230, aim: 'point', type: 'aoe_stun_vuln', stunDur: 2.2, vuln: 0.15, vulnDur: 3, radius: 185, range: 320 }
      )
    },
    solar: {
      id: 'solar', name: 'Солар', role: 'Маг', lane: 'mid', isJungler: false,
      hp: 4400, speed: 155, atk: 150, atkRange: 260, atkCd: 0.85,
      skills: Array.of(
        { name: '1н: Луч света', desc: 'Пробивает всех врагов на линии на 520 ур.', cd: 25, aim: 'line', type: 'skillshot', dmg: 520, range: 380 },
        { name: '2н: Ослепление', desc: 'Станит врагов в малой точке на 1.2с и наносит 280 ур.', cd: 50, aim: 'point', type: 'aoe_stun_vuln', stunDur: 1.2, vuln: 0.10, vulnDur: 2, radius: 105, range: 330 },
        { name: '3н: Солнечный щит', desc: 'Снижает входящий урон на 45% на 2.5с.', cd: 90, aim: 'instant', type: 'shield_bash', dr: 0.45, dur: 2.5, dmg: 150, radius: 100 },
        { name: 'Ульт: Гиперлуч', desc: 'Мощнейший луч через весь экран на 2800 ур.', cd: 240, aim: 'line', type: 'skillshot', dmg: 2800, range: 650 }
      )
    },
morgana: {
      id: 'morgana', name: 'Моргана', role: 'Маг', lane: 'mid', isJungler: false,
      hp: 4700, speed: 150, atk: 150, atkRange: 245, atkCd: 0.85,
      skills: Array.of(
        { name: '1н: Проклятая сфера', desc: 'Наносит 450 ур. по линии.', cd: 24, aim: 'line', type: 'skillshot', dmg: 450, range: 330 },
        { name: '2н: Болото боли', desc: 'Зона на 4с, наносящая 900 ур. и замедляющая на 25%.', cd: 50, aim: 'point', type: 'zone_dot', totalDmg: 900, dur: 4, radius: 145, range: 310 },
        { name: '3н: Тёмные оковы', desc: 'Станит врагов вокруг на 1.5с и наносит 400 ур.', cd: 80, aim: 'circle', type: 'aoe_stun_vuln', stunDur: 1.5, vuln: 0.15, vulnDur: 3, radius: 140 },
        { name: 'Ульт: Жатва душ', desc: 'Взрыв вокруг себя на 1900 ур. с отхилом 500 хп.', cd: 200, aim: 'circle', type: 'aoe_dmg_slow', dmg: 1900, slow: 0.3, slowDur: 1.5, radius: 185 }
      )
    },
    kronos: {
      id: 'kronos', name: 'Кронос', role: 'Маг', lane: 'mid', isJungler: false,
      hp: 4550, speed: 155, atk: 145, atkRange: 250, atkCd: 0.85,
      skills: Array.of(
        { name: '1н: Хроно-импульс', desc: 'Взрыв времени в точке на 440 ур.', cd: 20, aim: 'point', type: 'aoe_shot', dmg: 440, slow: 0.25, slowDur: 1, radius: 115, range: 320 },
        { name: '2н: Искажение потока', desc: 'Ускоряет союзников в круге на 15% на 4с.', cd: 65, aim: 'circle', type: 'aoe_speed', spdBonus: 0.15, dur: 4, radius: 200 },
        { name: '3н: Сдвиг во времени', desc: 'Рывок вперёд и лечение на 350 хп.', cd: 95, aim: 'line', type: 'dash', dmg: 200, dist: 180, range: 180 },
        { name: 'Ульт: Купол стазиса', desc: 'Замораживает врагов в круге на 2.5с и наносит 1400 ур.', cd: 250, aim: 'point', type: 'aoe_stun_vuln', stunDur: 2.5, vuln: 0.20, vulnDur: 3, radius: 175, range: 320 }
      )
    },
    zeus: {
      id: 'zeus', name: 'Зевс', role: 'Маг', lane: 'mid', isJungler: false,
      hp: 4400, speed: 155, atk: 150, atkRange: 255, atkCd: 0.85,
      skills: Array.of(
        { name: '1н: Цепная молния', desc: 'Разряд по линии на 420 ур.', cd: 22, aim: 'line', type: 'skillshot', dmg: 420, range: 340 },
        { name: '2н: Удар с неба', desc: 'Молния в точку: 700 ур. и мини-стан 0.5с.', cd: 48, aim: 'point', type: 'aoe_stun_vuln', stunDur: 0.5, vuln: 0.10, vulnDur: 2, radius: 110, range: 340 },
        { name: '3н: Шаровая молния', desc: 'Рывок в виде разряда на 400 ур.', cd: 75, aim: 'line', type: 'dash', dmg: 400, dist: 190, range: 190 },
        { name: 'Ульт: Гнев небес', desc: 'Бьёт молнией по всем 5 вражеским героям на карте на 1100 ур.', cd: 240, aim: 'instant', type: 'global_nuke', dmg: 1100 }
      )
    },
    kai: {
      id: 'kai', name: 'Кай', role: 'Убийца', lane: 'jungle', isJungler: true,
      hp: 4650, speed: 170, atk: 225, atkRange: 75, atkCd: 0.75,
      skills: Array.of(
        { name: '1н: Парные клинки', desc: 'Удар по дуге на 650 ур.', cd: 28, aim: 'line', type: 'slash', dmg: 650, radius: 115, range: 120 },
        { name: '2н: Бросок куная', desc: 'Бросает кунай на 450 ур. по линии.', cd: 35, aim: 'line', type: 'skillshot', dmg: 450, range: 310 },
        { name: '3н: Теневой бросок', desc: 'Стремительный рывок на 600 ур.', cd: 45, aim: 'line', type: 'dash', dmg: 600, dist: 210, range: 210 },
        { name: '4н: Дымовая завеса', desc: 'Невидимость на 3.5с и +15% бега.', cd: 85, aim: 'instant', type: 'bush_stealth', heal: 100, stealthDur: 3.5, ambushBonus: 0.15 },
        { name: 'Ульт: Танец клинков', desc: 'Широкий рывок на 3800 ур.', cd: 260, aim: 'line', type: 'shido_ult', dmg: 3800, dr: 0.25, dist: 190, range: 190 }
      )
    },
        nyx: {
      id: 'nyx', name: 'Никс', role: 'Убийца', lane: 'jungle', isJungler: true,
      hp: 4550, speed: 170, atk: 225, atkRange: 75, atkCd: 0.75,
      skills: Array.of(
        { name: '1н: Ядовитый укус', desc: 'Удар на 750 ур.', cd: 30, aim: 'line', type: 'slash', dmg: 750, radius: 110, range: 115 },
        { name: '2н: Прыжок паука', desc: 'Рывок на 550 ур.', cd: 40, aim: 'line', type: 'dash', dmg: 550, dist: 190, range: 190 },
        { name: '3н: Паутина', desc: 'Опутывает врагов в точке на 1.5с и наносит 300 ур.', cd: 65, aim: 'point', type: 'aoe_stun_vuln', stunDur: 1.5, vuln: 0.15, vulnDur: 3, radius: 120, range: 260 },
        { name: '4н: Ночное чутьё', desc: 'Ускоряет бег на 20% и ск. атаки на 15% на 4с.', cd: 75, aim: 'instant', type: 'self_buff', atkBonus: 0.15, skillBonus: 0, spdBonus: 0.20, dur: 4 },
        { name: 'Ульт: Казнь из тени', desc: 'Смертельный выпад на 3600 ур.', cd: 250, aim: 'line', type: 'shido_ult', dmg: 3600, dr: 0.25, dist: 185, range: 185 }
      )
    },
    raven: {
      id: 'raven', name: 'Рейвен', role: 'Убийца', lane: 'jungle', isJungler: true,
      hp: 4700, speed: 168, atk: 230, atkRange: 80, atkCd: 0.78,
      skills: Array.of(
        { name: '1н: Взмах косой', desc: 'Широкий удар косой на 700 ур.', cd: 32, aim: 'line', type: 'slash', dmg: 700, radius: 130, range: 130 },
        { name: '2н: Шаг ворона', desc: 'Дальний рывок сквозь стены.', cd: 50, aim: 'line', type: 'dash', dmg: 200, dist: 230, range: 230 },
        { name: '3н: Стая ворон', desc: 'Замедляет врагов вокруг на 35% на 2с и наносит 350 ур.', cd: 70, aim: 'circle', type: 'aoe_dmg_slow', dmg: 350, slow: 0.35, slowDur: 2, radius: 150 },
        { name: '4н: Похищение души', desc: 'Даёт щит -40% урона на 2.5с.', cd: 60, aim: 'instant', type: 'shield_bash', dr: 0.40, dur: 2.5, dmg: 150, radius: 100 },
        { name: 'Ульт: Жатва смерти', desc: 'Мощный рывок на 4200 ур.', cd: 280, aim: 'line', type: 'shido_ult', dmg: 4200, dr: 0.30, dist: 210, range: 210 }
      )
    },
    zero: {
      id: 'zero', name: 'Зиро', role: 'Убийца', lane: 'jungle', isJungler: true,
      hp: 4600, speed: 170, atk: 225, atkRange: 75, atkCd: 0.75,
      skills: Array.of(
        { name: '1н: Энергоразрез', desc: 'Удар на 650 ур.', cd: 25, aim: 'line', type: 'slash', dmg: 650, radius: 115, range: 120 },
        { name: '2н: Голограмма', desc: 'Рывок в сторону на 400 ур.', cd: 55, aim: 'line', type: 'dash', dmg: 400, dist: 180, range: 180 },
        { name: '3н: Фазовый скачок', desc: 'Второй рывок на 450 ур.', cd: 60, aim: 'line', type: 'dash', dmg: 450, dist: 180, range: 180 },
        { name: '4н: Перегрузка', desc: '+25% урон атак и навыков на 4с.', cd: 70, aim: 'instant', type: 'self_buff', atkBonus: 0.25, skillBonus: 0.15, spdBonus: 0.05, dur: 4 },
        { name: 'Ульт: Зеркальный штурм', desc: 'Серия ударов в рывке на 4000 ур.', cd: 270, aim: 'line', type: 'shido_ult', dmg: 4000, dr: 0.25, dist: 195, range: 195 }
      )
    },
fenrir: {
      id: 'fenrir', name: 'Фенрир', role: 'Убийца', lane: 'jungle', isJungler: true,
      hp: 4800, speed: 170, atk: 225, atkRange: 75, atkCd: 0.75,
      skills: Array.of(
        { name: '1н: Рваная рана', desc: 'Удар когтями на 700 ур. с замедлением 25% на 1.5с.', cd: 30, aim: 'line', type: 'cone_slow', dmg: 700, slow: 0.25, slowDur: 1.5, radius: 115, range: 120 },
        { name: '2н: Звериный наскок', desc: 'Прыжок со станом 0.6с и 550 ур.', cd: 50, aim: 'line', type: 'dash_stun', dmg: 550, stunDur: 0.6, dist: 190, range: 190 },
        { name: '3н: Охотничий вой', desc: '+20% ск. атаки и +15% бега на 4с.', cd: 75, aim: 'instant', type: 'self_buff', atkBonus: 0.15, skillBonus: 0, spdBonus: 0.15, dur: 4 },
        { name: '4н: Рывок по следу', desc: 'Быстрый рывок на среднюю дистанцию.', cd: 65, aim: 'line', type: 'dash', dmg: 250, dist: 210, range: 210 },
        { name: 'Ульт: Альфа-хищник', desc: 'Мощный бросок на 3800 ур. со станом 1с.', cd: 260, aim: 'line', type: 'dash_stun', dmg: 3800, stunDur: 1.0, dist: 185, range: 185 }
      )
    },
    akira: {
      id: 'akira', name: 'Акира', role: 'Убийца', lane: 'jungle', isJungler: true,
      hp: 4550, speed: 172, atk: 235, atkRange: 80, atkCd: 0.75,
      skills: Array.of(
        { name: '1н: Выпад катаной', desc: 'Точный удар на 750 ур.', cd: 30, aim: 'line', type: 'slash', dmg: 750, radius: 120, range: 130 },
        { name: '2н: Стойка ветра', desc: 'Даёт неуязвимость на 0.8с и наносит 400 ур.', cd: 55, aim: 'circle', type: 'invuln_strike', dmg: 400, invulnDur: 0.8, radius: 110 },
        { name: '3н: Двойной росчерк', desc: 'Два быстрых рывка по 550 ур.', cd: 65, aim: 'line', type: 'multi_dash', dashes: 2, dmg: 550, slow: 0.2, slowDur: 0.3, dist: 150, range: 280 },
        { name: '4н: Концентрация', desc: '+20% урон атак и навыков на 4с.', cd: 80, aim: 'instant', type: 'self_buff', atkBonus: 0.20, skillBonus: 0.20, spdBonus: 0.05, dur: 4 },
        { name: 'Ульт: Тысяча порезов', desc: 'Смертельный рывок на 4400 ур.', cd: 280, aim: 'line', type: 'shido_ult', dmg: 4400, dr: 0.30, dist: 190, range: 190 }
      )
    },
    kassi: {
      id: 'kassi', name: 'Касси', role: 'Стрелок', lane: 'bot', isJungler: false,
      hp: 4350, speed: 160, atk: 245, atkRange: 280, atkCd: 0.75,
      skills: Array.of(
        { name: '1н: Бронебойный болт', desc: 'Пробивает всех врагов на линии на 520 ур.', cd: 24, aim: 'line', type: 'skillshot', dmg: 520, range: 360 },
        { name: '2н: Отскок с выстрелом', desc: 'Рывок с замедлением врагов на 30% на 1.5с.', cd: 50, aim: 'line', type: 'dash', dmg: 300, dist: 150, range: 150 },
        { name: '3н: Залп арбалета', desc: '+25% ск. атаки на 3с.', cd: 70, aim: 'instant', type: 'atk_spd_buff', bonus: 0.25, dur: 3 },
        { name: 'Ульт: Снайперский выстрел', desc: 'Дальний выстрел через 2 экрана на 2600 ур.', cd: 210, aim: 'line', type: 'skillshot', dmg: 2600, range: 700 }
      )
    },
        reks: {
      id: 'reks', name: 'Рекс', role: 'Стрелок', lane: 'bot', isJungler: false,
      hp: 4500, speed: 155, atk: 240, atkRange: 270, atkCd: 0.75,
      skills: Array.of(
        { name: '1н: Граната-липучка', desc: 'Взрыв в точке на 600 ур.', cd: 28, aim: 'point', type: 'aoe_shot', dmg: 600, slow: 0.2, slowDur: 0.5, radius: 115, range: 330 },
        { name: '2н: Реактивный ранец', desc: 'Прыжок через препятствия.', cd: 65, aim: 'line', type: 'dash', dmg: 0, dist: 200, range: 200 },
        { name: '3н: Шквальный пулемёт', desc: '+35% ск. атаки на 3с.', cd: 75, aim: 'instant', type: 'atk_spd_buff', bonus: 0.35, dur: 3 },
        { name: 'Ульт: Ковровый обстрел', desc: 'Обстрел зоны 4с на 2900 ур.', cd: 230, aim: 'point', type: 'zone_dot', totalDmg: 2900, dur: 4, radius: 175, range: 360 }
      )
    },
    eirin: {
      id: 'eirin', name: 'Эйрин', role: 'Стрелок', lane: 'bot', isJungler: false,
      hp: 4350, speed: 165, atk: 240, atkRange: 275, atkCd: 0.75,
      skills: Array.of(
        { name: '1н: Серебряная стрела', desc: 'Быстрый выстрел на 480 ур.', cd: 22, aim: 'line', type: 'skillshot', dmg: 480, range: 340 },
        { name: '2н: Кандалы света', desc: 'Станит врагов в точке на 1.5с и наносит 350 ур.', cd: 55, aim: 'point', type: 'aoe_stun_vuln', stunDur: 1.5, vuln: 0.10, vulnDur: 2, radius: 105, range: 320 },
        { name: '3н: Тактический перекат', desc: 'Короткий рывок в сторону.', cd: 40, aim: 'line', type: 'dash', dmg: 0, dist: 145, range: 145 },
        { name: 'Ульт: Охота на тьму', desc: '+25% атаки и +15% бега на 6с.', cd: 210, aim: 'instant', type: 'self_buff', atkBonus: 0.25, skillBonus: 0, spdBonus: 0.15, dur: 6 }
      )
    },
    blaze: {
      id: 'blaze', name: 'Блейз', role: 'Стрелок', lane: 'bot', isJungler: false,
      hp: 4550, speed: 160, atk: 245, atkRange: 255, atkCd: 0.78,
      skills: Array.of(
        { name: '1н: Зажигательный залп', desc: 'Конус дроби на 550 ур.', cd: 25, aim: 'line', type: 'slash', dmg: 550, radius: 130, range: 220 },
        { name: '2н: Дымовая шашка', desc: 'Замедляет врагов в круге на 35% на 2с.', cd: 60, aim: 'point', type: 'aoe_dmg_slow', dmg: 250, slow: 0.35, slowDur: 2, radius: 140, range: 310 },
        { name: '3н: Тактический подкат', desc: 'Быстрый рывок вперёд.', cd: 55, aim: 'line', type: 'dash', dmg: 200, dist: 165, range: 165 },
        { name: 'Ульт: Термобарический заряд', desc: 'Мощный взрыв в точке на 2700 ур.', cd: 220, aim: 'point', type: 'aoe_shot', dmg: 2700, slow: 0.4, slowDur: 1, radius: 165, range: 350 }
      )
    },
    silvia: {
      id: 'silvia', name: 'Сильвия', role: 'Стрелок', lane: 'bot', isJungler: false,
      hp: 4350, speed: 162, atk: 240, atkRange: 280, atkCd: 0.75,
      skills: Array.of(
        { name: '1н: Веер стрел', desc: 'Удар стрелами по дуге на 520 ур.', cd: 26, aim: 'line', type: 'slash', dmg: 520, radius: 140, range: 260 },
        { name: '2н: Ястреб-разведчик', desc: 'Выстрел по линии на 350 ур. с замедлением 30%.', cd: 45, aim: 'line', type: 'cone_slow', dmg: 350, slow: 0.30, slowDur: 2, radius: 110, range: 380 },
        { name: '3н: Грация леса', desc: '+20% бег и +20% ск. атаки на 3.5с.', cd: 60, aim: 'instant', type: 'self_buff', atkBonus: 0, skillBonus: 0, spdBonus: 0.20, dur: 3.5 },
        { name: 'Ульт: Стрела бури', desc: 'Дальняя стрела через карту: 2200 ур. и стан 2с.', cd: 210, aim: 'line', type: 'dash_stun', dmg: 2200, stunDur: 2.0, dist: 650, range: 650 }
      )
    },

    goliath: {
      id: 'goliath', name: 'Голиаф', role: 'Танк', lane: 'bot', isJungler: false,
      hp: 7800, speed: 138, atk: 165, atkRange: 75, atkCd: 1.0,
      skills: Array.of(
        { name: '1н: Бросок валуна', desc: '400 ур. и замедление 35% на 2с.', cd: 28, aim: 'line', type: 'cone_slow', dmg: 400, slow: 0.35, slowDur: 2, radius: 115, range: 280 },
        { name: '2н: Каменная кожа', desc: 'Снижает входящий урон на 45% на 3с.', cd: 55, aim: 'instant', type: 'shield_bash', dr: 0.45, dur: 3, dmg: 150, radius: 100 },
        { name: '3н: Таран плечом', desc: 'Рывок со станом 1.5с и 450 ур.', cd: 75, aim: 'line', type: 'dash_stun', dmg: 450, stunDur: 1.5, dist: 170, range: 170 },
        { name: 'Ульт: Землетрясение', desc: 'Удар по земле на 1500 ур. и стан 1.8с вокруг.', cd: 220, aim: 'circle', type: 'aoe_stun_vuln', stunDur: 1.8, vuln: 0.15, vulnDur: 3, radius: 195 }
      )
    },
    brut: {
      id: 'brut', name: 'Брут', role: 'Танк', lane: 'bot', isJungler: false,
      hp: 7900, speed: 138, atk: 160, atkRange: 75, atkCd: 1.0,
      skills: Array.of(
        { name: '1н: Крюк мясника', desc: 'Удар цепью по линии на 450 ур. со станом 0.8с.', cd: 45, aim: 'line', type: 'skillshot', dmg: 450, range: 340 },
        { name: '2н: Ядовитое облако', desc: 'Урон вокруг себя 4с на 900 ур.', cd: 25, aim: 'circle', type: 'zone_dot', totalDmg: 900, dur: 4, radius: 140 },
        { name: '3н: Сокрушающий топот', desc: 'Замедление 40% на 2с и 350 ур.', cd: 50, aim: 'circle', type: 'aoe_dmg_slow', dmg: 350, slow: 0.40, slowDur: 2, radius: 155 },
        { name: 'Ульт: Мёртвая хватка', desc: 'Обездвиживает врагов рядом на 2.5с и наносит 1400 ур.', cd: 210, aim: 'circle', type: 'aoe_stun_vuln', stunDur: 2.5, vuln: 0.20, vulnDur: 3, radius: 145 }
      )
    },
    titanx: {
      id: 'titanx', name: 'Титан-X', role: 'Танк', lane: 'bot', isJungler: false,
      hp: 7700, speed: 140, atk: 165, atkRange: 80, atkCd: 0.95,
      skills: Array.of(
        { name: '1н: Ракетный кулак', desc: 'Выстрел кулаком на 420 ур.', cd: 25, aim: 'line', type: 'skillshot', dmg: 420, range: 310 },
        { name: '2н: Энергокупол', desc: 'Щит -50% урона на 3с вокруг себя.', cd: 85, aim: 'circle', type: 'shield_bash', dr: 0.50, dur: 3, dmg: 200, radius: 140 },
        { name: '3н: Реактивный прыжок', desc: 'Прыжок в точку со станом 1.2с и 400 ур.', cd: 75, aim: 'point', type: 'aoe_stun_vuln', stunDur: 1.2, vuln: 0.10, vulnDur: 2, radius: 135, range: 240 },
        { name: 'Ульт: Перегрузка ядра', desc: 'Мощный взрыв на 2100 ур. и -40% урона на 3с.', cd: 240, aim: 'circle', type: 'ares_ult', dmg: 2100, dur: 3, radius: 190 }
      )
    },
    bastion: {
      id: 'bastion', name: 'Бастион', role: 'Танк', lane: 'bot', isJungler: false,
      hp: 8000, speed: 135, atk: 155, atkRange: 75, atkCd: 1.0,
      skills: Array.of(
        { name: '1н: Удар булавой', desc: '380 ур. и уязвимость цели +15% урона на 3с.', cd: 24, aim: 'line', type: 'cone_slow', dmg: 380, slow: 0.25, slowDur: 1.5, radius: 120, range: 130 },
        { name: '2н: Провокация', desc: 'Станит врагов вокруг на 1.5с и даёт щит -40% урона.', cd: 65, aim: 'circle', type: 'aoe_stun_vuln', stunDur: 1.5, vuln: 0.15, vulnDur: 2, radius: 150 },
        { name: '3н: Марш-бросок', desc: '+25% бега себе и союзникам рядом на 4с.', cd: 70, aim: 'circle', type: 'aoe_speed', spdBonus: 0.25, dur: 4, radius: 220 },
        { name: 'Ульт: Нерушимая крепость', desc: 'Снижает входящий урон на 75% на 4с и лечит союзников рядом.', cd: 230, aim: 'circle', type: 'aoe_heal_slow', heal: 600, slow: 0.4, slowDur: 3, radius: 200 }
      )
    },
    kraken: {
      id: 'kraken', name: 'Кракен', role: 'Танк', lane: 'bot', isJungler: false,
      hp: 7750, speed: 140, atk: 160, atkRange: 80, atkCd: 1.0,
      skills: Array.of(
        { name: '1н: Волна прибоя', desc: 'Отталкивает врагов на 350 ур.', cd: 30, aim: 'circle', type: 'aoe_push', dmg: 350, radius: 145 },
        { name: '2н: Панцирь глубин', desc: 'Лечит себя на 800 хп и снижает урон на 30% на 2с.', cd: 60, aim: 'instant', type: 'shield_bash', dr: 0.30, dur: 2, dmg: 100, radius: 100 },
        { name: '3н: Якорь бездны', desc: 'Приковывает врагов в точке на 2с и наносит 400 ур.', cd: 70, aim: 'point', type: 'aoe_stun_vuln', stunDur: 2.0, vuln: 0.15, vulnDur: 2, radius: 120, range: 270 },
        { name: 'Ульт: Щупальца бездны', desc: 'Станит всех врагов в огромном круге на 2.2с и наносит 1500 ур.', cd: 230, aim: 'point', type: 'aoe_stun_vuln', stunDur: 2.2, vuln: 0.20, vulnDur: 3, radius: 205, range: 280 }
      )
    },
    valkyrie: {
      id: 'valkyrie', name: 'Валькирия', role: 'Рыцарь', lane: 'top', isJungler: false,
      hp: 6200, speed: 158, atk: 200, atkRange: 85, atkCd: 0.85,
      skills: Array.of(
        { name: '1н: Небесный выпад', desc: 'Рывок на 550 ур.', cd: 28, aim: 'line', type: 'dash', dmg: 550, dist: 165, range: 165 },
        { name: '2н: Парирование', desc: 'Щит -70% урона на 1.5с + контратака 450 ур.', cd: 55, aim: 'circle', type: 'shield_bash', dr: 0.70, dur: 1.5, dmg: 450, radius: 115 },
        { name: '3н: Знамя валькирий', desc: '+15% атаки и бега союзникам рядом на 4с.', cd: 75, aim: 'circle', type: 'aoe_speed', spdBonus: 0.15, dur: 4, radius: 200 },
        { name: 'Ульт: Суд небес', desc: 'Арена дуэли: 1300 ур., +25% ск. атаки и брони на 5с.', cd: 210, aim: 'circle', type: 'ares_ult', dmg: 1300, dur: 5, radius: 175 }
      )
    },
    hector: {
      id: 'hector', name: 'Гектор', role: 'Рыцарь', lane: 'top', isJungler: false,
      hp: 6400, speed: 152, atk: 205, atkRange: 85, atkCd: 0.85,
      skills: Array.of(
        { name: '1н: Круговой разруб', desc: 'Удар вокруг себя на 600 ур.', cd: 26, aim: 'circle', type: 'slash', dmg: 600, radius: 130 },
        { name: '2н: Рывок копьём', desc: 'Линейный рывок на 700 ур.', cd: 48, aim: 'line', type: 'dash', dmg: 700, dist: 185, range: 185 },
        { name: '3н: Несгибаемая воля', desc: 'Щит -55% урона на 3с.', cd: 70, aim: 'instant', type: 'shield_bash', dr: 0.55, dur: 3, dmg: 200, radius: 110 },
        { name: 'Ульт: Последний рубеж', desc: 'Неуязвимость на 2.5с и +30% урон атак на 5с.', cd: 240, aim: 'instant', type: 'invuln_strike', dmg: 900, invulnDur: 2.5, radius: 140 }
      )
    },
    ragnar: {
      id: 'ragnar', name: 'Рагнар', role: 'Боец', lane: 'top', isJungler: false,
      hp: 5850, speed: 158, atk: 210, atkRange: 80, atkCd: 0.85,
      skills: Array.of(
        { name: '1н: Бросок топора', desc: '480 ур. и замедление 30% на 2с.', cd: 25, aim: 'line', type: 'cone_slow', dmg: 480, slow: 0.30, slowDur: 2, radius: 110, range: 280 },
        { name: '2н: Вихрь ярости', desc: 'Вращение с топорами: 1100 ур. вокруг.', cd: 50, aim: 'circle', type: 'aoe_dmg_slow', dmg: 1100, slow: 0.2, slowDur: 1, radius: 145 },
        { name: '3н: Прыжок викинга', desc: 'Прыжок в точку на 650 ур.', cd: 65, aim: 'point', type: 'aoe_shot', dmg: 650, slow: 0.25, slowDur: 1, radius: 125, range: 230 },
        { name: 'Ульт: Рагнарёк', desc: '+25% бег и +35% урон атак на 6с.', cd: 210, aim: 'instant', type: 'self_buff', atkBonus: 0.35, skillBonus: 0.10, spdBonus: 0.25, dur: 6 }
      )
    },
    drako: {
      id: 'drako', name: 'Драко', role: 'Боец', lane: 'top', isJungler: false,
      hp: 6000, speed: 155, atk: 205, atkRange: 85, atkCd: 0.85,
      skills: Array.of(
        { name: '1н: Когти дракона', desc: 'Удар на 650 ур.', cd: 28, aim: 'line', type: 'slash', dmg: 650, radius: 120, range: 125 },
        { name: '2н: Огненное дыхание', desc: 'Конус огня на 550 ур.', cd: 45, aim: 'line', type: 'cone_slow', dmg: 550, slow: 0.25, slowDur: 1.5, radius: 140, range: 190 },
        { name: '3н: Взмах крыльев', desc: 'Рывок на 450 ур.', cd: 65, aim: 'line', type: 'dash', dmg: 450, dist: 185, range: 185 },
        { name: 'Ульт: Форма дракона', desc: 'Огненный взрыв 1400 ур. +30% урон атак и навыков на 7с.', cd: 230, aim: 'circle', type: 'ares_ult', dmg: 1400, dur: 7, radius: 170 }
      )
    },
    kenshi: {
      id: 'kenshi', name: 'Кенши', role: 'Рыцарь', lane: 'top', isJungler: false,
      hp: 6150, speed: 160, atk: 205, atkRange: 85, atkCd: 0.82,
      skills: Array.of(
        { name: '1н: Быстрый выхват', desc: 'Рывок на 500 ур.', cd: 24, aim: 'line', type: 'dash', dmg: 500, dist: 160, range: 160 },
        { name: '2н: Круговая защита', desc: 'Щит -55% урона на 2с + удар 400 ур.', cd: 50, aim: 'circle', type: 'shield_bash', dr: 0.55, dur: 2, dmg: 400, radius: 120 },
        { name: '3н: Волна ветра', desc: 'Дальний разрез мечом на 600 ур.', cd: 65, aim: 'line', type: 'skillshot', dmg: 600, range: 310 },
        { name: 'Ульт: Печать мастера', desc: 'Стан на 1.5с и серия ударов на 2200 ур.', cd: 210, aim: 'line', type: 'dash_stun', dmg: 2200, stunDur: 1.5, dist: 180, range: 180 }
      )
    },
    selena: {
      id: 'selena', name: 'Селена', role: 'Поддержка', lane: 'bot', isJungler: false,
      hp: 4650, speed: 160, atk: 140, atkRange: 185, atkCd: 0.9,
      skills: Array.of(
        { name: '1н: Лунный свет', desc: 'Лечит союзников в круге на 450 хп.', cd: 22, aim: 'point', type: 'aoe_heal_slow', heal: 450, slow: 0.25, slowDur: 1, radius: 145, range: 280 },
        { name: '2н: Звёздный дождь', desc: '+15% бега союзникам в круге на 4с.', cd: 45, aim: 'circle', type: 'aoe_speed', spdBonus: 0.15, dur: 4, radius: 210 },
        { name: '3н: Колыбельная', desc: 'Усыпляет (станит) врагов в точке на 2с.', cd: 75, aim: 'point', type: 'aoe_stun_vuln', stunDur: 2.0, vuln: 0.10, vulnDur: 2, radius: 120, range: 290 },
        { name: 'Ульт: Лунное затмение', desc: 'Даёт всей команде маскировку и +20% бега на 5с.', cd: 220, aim: 'instant', type: 'global_stealth', dur: 5 }
      )
    },
    oracle: {
      id: 'oracle', name: 'Оракул', role: 'Поддержка', lane: 'bot', isJungler: false,
      hp: 4750, speed: 158, atk: 140, atkRange: 185, atkCd: 0.9,
      skills: Array.of(
        { name: '1н: Очищение', desc: 'Щит союзнику -40% урона на 3с и лечение 300 хп.', cd: 35, aim: 'point', type: 'ally_shield', dr: 0.40, dur: 3, radius: 110, range: 320 },
        { name: '2н: Знак судьбы', desc: 'Наносит 400 ур. и замедляет врагов на 30%.', cd: 50, aim: 'point', type: 'aoe_dmg_slow', dmg: 400, slow: 0.30, slowDur: 2, radius: 140, range: 300 },
        { name: '3н: Оплот духа', desc: 'Щит всем союзникам рядом (-50% урона на 2.5с).', cd: 65, aim: 'circle', type: 'ult_zon', stunDur: 0.5, dr: 0.50, shieldDur: 2.5, radius: 190 },
        { name: 'Ульт: Отсрочка смерти', desc: 'Глобальное лечение 700 хп и щит -40% урона на 3с.', cd: 240, aim: 'instant', type: 'global_heal', heal: 700 }
      )
    },
    bard: {
      id: 'bard', name: 'Бард', role: 'Поддержка', lane: 'bot', isJungler: false,
      hp: 4700, speed: 162, atk: 140, atkRange: 185, atkCd: 0.9,
      skills: Array.of(
        { name: '1н: Аккорд диссонанса', desc: '420 ур. и замедление 25% на 2с.', cd: 24, aim: 'line', type: 'cone_slow', dmg: 420, slow: 0.25, slowDur: 2, radius: 115, range: 280 },
        { name: '2н: Песнь бодрости', desc: 'Лечит 350 хп и ускоряет союзников на 15% на 4с.', cd: 45, aim: 'circle', type: 'aoe_heal_slow', heal: 350, slow: 0.2, slowDur: 1, radius: 170 },
        { name: '3н: Проход сквозь грань', desc: 'Рывок сквозь стену на 220 ед.', cd: 90, aim: 'line', type: 'dash', dmg: 0, dist: 220, range: 220 },
        { name: 'Ульт: Финал симфонии', desc: 'Усыпляет (станит) всех врагов в огромной зоне на 2.5с.', cd: 220, aim: 'point', type: 'aoe_stun_vuln', stunDur: 2.5, vuln: 0.15, vulnDur: 3, radius: 195, range: 330 }
      )
    },
    bob: {
      id: 'bob', name: 'Механик Боб', role: 'Поддержка', lane: 'bot', isJungler: false,
      hp: 4900, speed: 155, atk: 145, atkRange: 180, atkCd: 0.9,
      skills: Array.of(
        { name: '1н: Ремонтный дрон', desc: 'Лечит союзников в точке на 500 хп.', cd: 30, aim: 'point', type: 'aoe_heal_slow', heal: 500, slow: 0.1, slowDur: 0.5, radius: 130, range: 280 },
        { name: '2н: Грави-мина', desc: 'Взрыв в точке: 350 ур. и стан 1.5с.', cd: 45, aim: 'point', type: 'aoe_stun_vuln', stunDur: 1.5, vuln: 0.15, vulnDur: 2, radius: 115, range: 270 },
        { name: '3н: Ускоритель', desc: '+25% бега союзникам рядом на 4с.', cd: 65, aim: 'circle', type: 'aoe_speed', spdBonus: 0.25, dur: 4, radius: 210 },
        { name: 'Ульт: Силовой купол', desc: 'Щит -70% урона всем союзникам в круге на 3с.', cd: 240, aim: 'circle', type: 'ult_zon', stunDur: 1.0, dr: 0.70, shieldDur: 3, radius: 190 }
      )
    }
  },

  items: Array.of(
    { id: 'it_1', name: 'Клинок Дуэлянта', cost: 850, desc: '+65 Атака, +15% Ск. атаки', stats: { atk: 65, atkSpd: 0.15 } },
    { id: 'it_2', name: 'Секира Палача', cost: 1100, desc: '+95 Атака, +10% Вампиризм', stats: { atk: 95, vamp: 0.10 } },
    { id: 'it_3', name: 'Копьё Прорыва', cost: 1050, desc: '+85 Атака, +10% КД', stats: { atk: 85, cdr: 0.10 } },
    { id: 'it_4', name: 'Меч Кровавой Луны', cost: 1150, desc: '+80 Атака, +18% Вампиризм', stats: { atk: 80, vamp: 0.18 } },
    { id: 'it_5', name: 'Громовой Лук', cost: 1000, desc: '+45 Атака, +25% Ск. атаки', stats: { atk: 45, atkSpd: 0.25 } },
    { id: 'it_6', name: 'Кинжал Тени', cost: 950, desc: '+70 Атака, +22% урон из кустов', stats: { atk: 70, ambushDmg: 0.22 } },
    { id: 'it_7', name: 'Молот Сокрушителя', cost: 1100, desc: '+90 Атака, +500 ХП', stats: { atk: 90, hp: 500 } },
    { id: 'it_8', name: 'Клинок Берсерка', cost: 1200, desc: '+100 Атака, +20% Ск. атаки', stats: { atk: 100, atkSpd: 0.20 } },
    { id: 'it_9', name: 'Отравленный Стилет', cost: 900, desc: '+60 Атака, +12% Ск. атаки, +6% Бег', stats: { atk: 60, atkSpd: 0.12, spdPct: 0.06 } },
    { id: 'it_10', name: 'Арбалет Охотника', cost: 1050, desc: '+65 Атака, +20% Ск. атаки', stats: { atk: 65, atkSpd: 0.20 } },
    { id: 'it_11', name: 'Зуб Дракона', cost: 1150, desc: '+95 Атака, +12% Вампиризм', stats: { atk: 95, vamp: 0.12 } },
    { id: 'it_12', name: 'Парные Сабли', cost: 950, desc: '+50 Атака, +25% Ск. атаки, +8% Бег', stats: { atk: 50, atkSpd: 0.25, spdPct: 0.08 } },
    { id: 'it_13', name: 'Клинок Истины', cost: 1250, desc: '+105 Атака, +15% КД', stats: { atk: 105, cdr: 0.15 } },
    { id: 'it_14', name: 'Глефа Рассечения', cost: 1000, desc: '+80 Атака, +400 ХП', stats: { atk: 80, hp: 400 } },
    { id: 'it_15', name: 'Коготь Контрджангла', cost: 650, desc: '+45 Атака, +45% урон по лесу/Лорду', stats: { atk: 45, jungleDmg: 0.45 } },
    { id: 'it_16', name: 'Рапира Мастера', cost: 1100, desc: '+80 Атака, +18% Ск. атаки, +6% Бег', stats: { atk: 80, atkSpd: 0.18, spdPct: 0.06 } },
    { id: 'it_17', name: 'Тяжёлый Клеймор', cost: 1050, desc: '+110 Атака, +450 ХП', stats: { atk: 110, hp: 450 } },
    { id: 'it_18', name: 'Потрошитель Брони', cost: 1150, desc: '+90 Атака, +10% Урон навыков', stats: { atk: 90, skillDmg: 0.10 } },
    { id: 'it_19', name: 'Клинок Восхода', cost: 1000, desc: '+65 Атака, +15% КД, +10% Вампиризм', stats: { atk: 65, cdr: 0.15, vamp: 0.10 } },
    { id: 'it_20', name: 'Алебарда Подавления', cost: 1100, desc: '+75 Атака, +600 ХП, -6% урона', stats: { atk: 75, hp: 600, dr: 0.06 } },
    { id: 'it_21', name: 'Сфера Времени', cost: 900, desc: '+20% Сокращение КД, +400 ХП', stats: { cdr: 0.20, hp: 400 } },
    { id: 'it_22', name: 'Ткач Чар', cost: 1050, desc: '+16% Урон всех навыков, +10% КД', stats: { skillDmg: 0.16, cdr: 0.10 } },
    { id: 'it_23', name: 'Ядро Натиска', cost: 1000, desc: '+20% Урон рывков, +6% Бег', stats: { dashDmg: 0.20, spdPct: 0.06 } },
    { id: 'it_24', name: 'Корона Контроля', cost: 1000, desc: '+20% Урон по оглушённым/замедленным, +450 ХП', stats: { ccDmg: 0.20, hp: 450 } },
    { id: 'it_25', name: 'Клык Вампира', cost: 850, desc: '+18% Вампиризм от навыков и атак', stats: { vamp: 0.18 } },
    { id: 'it_26', name: 'Кристалл Бездны', cost: 1200, desc: '+22% Урон всех навыков', stats: { skillDmg: 0.22 } },
    { id: 'it_27', name: 'Жезл Молний', cost: 1050, desc: '+15% Урон навыков, +12% КД', stats: { skillDmg: 0.15, cdr: 0.12 } },
    { id: 'it_28', name: 'Книга Проклятий', cost: 950, desc: '+14% Урон навыков, +400 ХП', stats: { skillDmg: 0.14, hp: 400 } },
    { id: 'it_29', name: 'Ледяной Скипетр', cost: 1000, desc: '+12% Урон навыков, +600 ХП', stats: { skillDmg: 0.12, hp: 600 } },
    { id: 'it_30', name: 'Песочные Часы', cost: 1150, desc: '+18% КД, -8% входящего урона', stats: { cdr: 0.18, dr: 0.08 } },
    { id: 'it_31', name: 'Кольцо Эха', cost: 1100, desc: '+20% КД, +10% Урон навыков', stats: { cdr: 0.20, skillDmg: 0.10 } },
    { id: 'it_32', name: 'Амулет Засады', cost: 950, desc: '+14% Урон навыков, +20% урон из кустов', stats: { skillDmg: 0.14, ambushDmg: 0.20 } },
    { id: 'it_33', name: 'Сфера Казни', cost: 1150, desc: '+18% Урон навыков, +50 Атака', stats: { skillDmg: 0.18, atk: 50 } },
    { id: 'it_34', name: 'Талисман Дуэли', cost: 1000, desc: '+16% Урон навыков, +10% Вампиризм', stats: { skillDmg: 0.16, vamp: 0.10 } },
    { id: 'it_35', name: 'Посох Разрушения', cost: 1200, desc: '+25% Урон навыков, -5% Бег', stats: { skillDmg: 0.25, spdPct: -0.05 } },
    { id: 'it_36', name: 'Зеркало Чар', cost: 1050, desc: '+10% КД, +650 ХП, -6% урона', stats: { cdr: 0.10, hp: 650, dr: 0.06 } },
    { id: 'it_37', name: 'Катализатор Ярости', cost: 1000, desc: '+14% Урон навыков, +15% Ск. атаки', stats: { skillDmg: 0.14, atkSpd: 0.15 } },
    { id: 'it_38', name: 'Руна Потока', cost: 900, desc: '+25% Сокращение КД', stats: { cdr: 0.25 } },
    { id: 'it_39', name: 'Око Охотника', cost: 950, desc: '+12% Урон навыков, +8% Бег', stats: { skillDmg: 0.12, spdPct: 0.08 } },
    { id: 'it_40', name: 'Сердце Феникса', cost: 1250, desc: '+18% Урон навыков, +700 ХП', stats: { skillDmg: 0.18, hp: 700 } },
    { id: 'it_41', name: 'Кираса Стойкости', cost: 950, desc: '+1000 ХП, -10% входящего урона', stats: { hp: 1000, dr: 0.10 } },
    { id: 'it_42', name: 'Сердце Стража', cost: 1150, desc: '+1500 ХП, +35 реген ХП/сек', stats: { hp: 1500, regen: 35 } },
    { id: 'it_43', name: 'Шипастый Панцирь', cost: 950, desc: '+850 ХП, возвращает 18% урона врагу', stats: { hp: 850, reflect: 0.18 } },
    { id: 'it_44', name: 'Щит Бессмертия', cost: 1300, desc: '+1100 ХП, -12% входящего урона', stats: { hp: 1100, dr: 0.12 } },
    { id: 'it_45', name: 'Панцирь Анти-крита', cost: 1000, desc: '+1200 ХП, -10% входящего урона', stats: { hp: 1200, dr: 0.10 } },
    { id: 'it_46', name: 'Мантия Сопротивления', cost: 1000, desc: '+1050 ХП, -11% входящего урона', stats: { hp: 1050, dr: 0.11 } },
    { id: 'it_47', name: 'Шлем Несокрушимости', cost: 1050, desc: '+950 ХП, -10% урона, +8% КД', stats: { hp: 950, dr: 0.10, cdr: 0.08 } },
    { id: 'it_48', name: 'Эгида Спасения', cost: 1100, desc: '+1100 ХП, +10% КД, -8% урона', stats: { hp: 1100, cdr: 0.10, dr: 0.08 } },
    { id: 'it_49', name: 'Броня Лесного Титана', cost: 1150, desc: '+1300 ХП, +10% Бег, +20 реген', stats: { hp: 1300, spdPct: 0.10, regen: 20 } },
    { id: 'it_50', name: 'Латный Доспех Рыцаря', cost: 1100, desc: '+1000 ХП, -12% входящего урона', stats: { hp: 1000, dr: 0.12 } },
    { id: 'it_51', name: 'Аура Холода', cost: 1050, desc: '+950 ХП, -9% входящего урона, +8% КД', stats: { hp: 950, dr: 0.09, cdr: 0.08 } },
    { id: 'it_52', name: 'Огненный Плащ', cost: 1000, desc: '+1000 ХП, +25% урон по лесным мобам', stats: { hp: 1000, jungleDmg: 0.25 } },
    { id: 'it_53', name: 'Бастион Осады', cost: 1100, desc: '+1250 ХП, -11% входящего урона', stats: { hp: 1250, dr: 0.11 } },
    { id: 'it_54', name: 'Кристальный Щит', cost: 950, desc: '+800 ХП, +15% КД, -6% урона', stats: { hp: 800, cdr: 0.15, dr: 0.06 } },
    { id: 'it_55', name: 'Чешуя Дракона', cost: 1200, desc: '+1400 ХП, +15% Сила лечения и щитов', stats: { hp: 1400, healPower: 0.15 } },
    { id: 'it_56', name: 'Оплот Команды', cost: 1050, desc: '+950 ХП, -10% входящего урона', stats: { hp: 950, dr: 0.10 } },
    { id: 'it_57', name: 'Кольчуга Отражения', cost: 1000, desc: '+850 ХП, возвращает 15% урона, +6% КД', stats: { hp: 850, reflect: 0.15, cdr: 0.06 } },
    { id: 'it_58', name: 'Стена Щитов', cost: 1150, desc: '+1100 ХП, -12% входящего урона', stats: { hp: 1100, dr: 0.12 } },
    { id: 'it_59', name: 'Кровь Голема', cost: 1250, desc: '+1800 Макс. ХП', stats: { hp: 1800 } },
    { id: 'it_60', name: 'Печать Стойкости', cost: 950, desc: '+700 ХП, -10% урона, +10% Вампиризм', stats: { hp: 700, dr: 0.10, vamp: 0.10 } },
    { id: 'it_61', name: 'Сапоги Ветра', cost: 450, desc: '+18% Скорость бега', stats: { spdPct: 0.18 } },
    { id: 'it_62', name: 'Сапоги Тактика', cost: 500, desc: '+15% Сокращение КД, +10% Бег', stats: { cdr: 0.15, spdPct: 0.10 } },
    { id: 'it_63', name: 'Сапоги Берсерка', cost: 500, desc: '+18% Скорость атаки, +10% Бег', stats: { atkSpd: 0.18, spdPct: 0.10 } },
    { id: 'it_64', name: 'Сапоги Стража', cost: 550, desc: '+10% Бег, -8% входящего урона', stats: { spdPct: 0.10, dr: 0.08 } },
    { id: 'it_65', name: 'Сапоги Стойкости', cost: 550, desc: '+10% Бег, +350 ХП, -5% урона', stats: { spdPct: 0.10, hp: 350, dr: 0.05 } },
    { id: 'it_66', name: 'Сапоги Охотника', cost: 500, desc: '+12% Бег, +25% урон по лесу', stats: { spdPct: 0.12, jungleDmg: 0.25 } },
    { id: 'it_67', name: 'Сапоги Тени', cost: 550, desc: '+14% Бег, +10% урон из кустов', stats: { spdPct: 0.14, ambushDmg: 0.10 } },
    { id: 'it_68', name: 'Плащ Засады', cost: 900, desc: '+10% Бег, +20% урон из кустов, +10% КД', stats: { spdPct: 0.10, ambushDmg: 0.20, cdr: 0.10 } },
    { id: 'it_69', name: 'Крылья Гермеса', cost: 1050, desc: '+20% Скорость бега, +300 ХП', stats: { spdPct: 0.20, hp: 300 } },
    { id: 'it_70', name: 'Пояс Рывка', cost: 1000, desc: '+8% Бег, +500 ХП, +12% Урон рывков', stats: { spdPct: 0.08, hp: 500, dashDmg: 0.12 } },
    { id: 'it_71', name: 'Фонарь Разведчика', cost: 800, desc: '+10% Бег, +15% КД, +300 ХП', stats: { spdPct: 0.10, cdr: 0.15, hp: 300 } },
    { id: 'it_72', name: 'Кольцо Свободы', cost: 1050, desc: '+10% Бег, +450 ХП, -6% урона', stats: { spdPct: 0.10, hp: 450, dr: 0.06 } },
    { id: 'it_73', name: 'Сапоги Скитальца', cost: 600, desc: '+22% Скорость бега', stats: { spdPct: 0.22 } },
    { id: 'it_74', name: 'Призрачный Клинок', cost: 1050, desc: '+60 Атака, +12% Бег', stats: { atk: 60, spdPct: 0.12 } },
    { id: 'it_75', name: 'Амулет Ветра', cost: 900, desc: '+12% Бег, +15% Ск. атаки, +10% КД', stats: { spdPct: 0.12, atkSpd: 0.15, cdr: 0.10 } },
    { id: 'it_76', name: 'Тропа Лесника', cost: 850, desc: '+14% Бег, +30% урон по лесу, +10% Вампиризм', stats: { spdPct: 0.14, jungleDmg: 0.30, vamp: 0.10 } },
    { id: 'it_77', name: 'Сфера Телепорта', cost: 1100, desc: '+15% КД, +12% Бег, +400 ХП', stats: { cdr: 0.15, spdPct: 0.12, hp: 400 } },
    { id: 'it_78', name: 'Ловец Душ', cost: 950, desc: '+10% Бег, +12% Урон навыков', stats: { spdPct: 0.10, skillDmg: 0.12 } },
    { id: 'it_79', name: 'Метка Следопыта', cost: 850, desc: '+10% Бег, +55 Атака', stats: { spdPct: 0.10, atk: 55 } },
    { id: 'it_80', name: 'Ветер Перемен', cost: 1000, desc: '+12% Бег, +600 ХП', stats: { spdPct: 0.12, hp: 600 } },
    { id: 'it_81', name: 'Реликвия Оплота', cost: 950, desc: '+25% Сила лечения и щитов, +10% КД', stats: { healPower: 0.25, cdr: 0.10 } },
    { id: 'it_82', name: 'Жезл Благословения', cost: 1100, desc: '+30% Сила лечения и щитов, +600 ХП', stats: { healPower: 0.30, hp: 600 } },
    { id: 'it_83', name: 'Горн Натиска', cost: 1050, desc: '+600 ХП, +10% КД, +8% Бег', stats: { hp: 600, cdr: 0.10, spdPct: 0.08 } },
    { id: 'it_84', name: 'Кубок Жизни', cost: 1000, desc: '+500 ХП, +15% КД, +15% Сила лечения', stats: { hp: 500, cdr: 0.15, healPower: 0.15 } },
    { id: 'it_85', name: 'Щит Хранителя', cost: 1050, desc: '+800 ХП, -8% урона, +15% Сила щитов', stats: { hp: 800, dr: 0.08, healPower: 0.15 } },
    { id: 'it_86', name: 'Знамя Победы', cost: 1150, desc: '+850 ХП, +45 Атака, -6% урона', stats: { hp: 850, atk: 45, dr: 0.06 } },
    { id: 'it_87', name: 'Амулет Жертвы', cost: 950, desc: '+1100 ХП, -8% входящего урона', stats: { hp: 1100, dr: 0.08 } },
    { id: 'it_88', name: 'Колокол Очищения', cost: 1100, desc: '+650 ХП, +15% КД, -6% урона', stats: { hp: 650, cdr: 0.15, dr: 0.06 } },
    { id: 'it_89', name: 'Свиток Мудрости', cost: 850, desc: '+15% КД, +10% Урон навыков, +300 ХП', stats: { cdr: 0.15, skillDmg: 0.10, hp: 300 } },
    { id: 'it_90', name: 'Камень Созидания', cost: 900, desc: '+750 ХП, +5 золота/сек пассивно', stats: { hp: 750, goldPerSec: 5 } },
    { id: 'it_91', name: 'Сфера Уязвимости', cost: 1050, desc: '+14% Урон навыков, +10% КД', stats: { skillDmg: 0.14, cdr: 0.10 } },
    { id: 'it_92', name: 'Купол Защиты', cost: 1150, desc: '+900 ХП, -10% входящего урона', stats: { hp: 900, dr: 0.10 } },
    { id: 'it_93', name: 'Кристалл Резонанса', cost: 1000, desc: '+20% Сила лечения, +8% Бег', stats: { healPower: 0.20, spdPct: 0.08 } },
    { id: 'it_94', name: 'Око Оракула', cost: 950, desc: '+650 ХП, +15% КД, +6% Бег', stats: { hp: 650, cdr: 0.15, spdPct: 0.06 } },
    { id: 'it_95', name: 'Клятва Верности', cost: 1100, desc: '+800 ХП, +12% Урон навыков', stats: { hp: 800, skillDmg: 0.12 } },
    { id: 'it_96', name: 'Тотем Исцеления', cost: 1000, desc: '+750 ХП, +10% КД, +20 реген ХП/сек', stats: { hp: 750, cdr: 0.10, regen: 20 } },
    { id: 'it_97', name: 'Эликсир Титана', cost: 750, desc: '+800 ХП, +10% Урон навыков, +40 Атака', stats: { hp: 800, skillDmg: 0.10, atk: 40 } },
    { id: 'it_98', name: 'Эликсир Скорости', cost: 750, desc: '+12% Бег, +15% КД, +15% Ск. атаки', stats: { spdPct: 0.12, cdr: 0.15, atkSpd: 0.15 } },
    { id: 'it_99', name: 'Сердце Лорда', cost: 1350, desc: '+1000 ХП, +60 Атака, +12% Урон навыков, +30% по Лорду', stats: { hp: 1000, atk: 60, skillDmg: 0.12, jungleDmg: 0.30 } },
    { id: 'it_100', name: 'Корона Абсолюта', cost: 1500, desc: '+900 ХП, +60 Атака, +12% Урон навыков, +10% КД, +8% Бег', stats: { hp: 900, atk: 60, skillDmg: 0.12, cdr: 0.10, spdPct: 0.08 } }
  )
};
