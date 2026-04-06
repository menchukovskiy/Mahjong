const TYPES = [
  "bamboos_1",
  "bamboos_2",
  "bamboos_3",
  "bamboos_4",
  "bamboos_5",
  "bamboos_6",
  "bamboos_7",
  "bamboos_8",
  "bamboos_9",

  "characters_1",
  "characters_2",
  "characters_3",
  "characters_4",
  "characters_5",
  "characters_6",
  "characters_7",
  "characters_8",
  "characters_9",

  "circles_1",
  "circles_2",
  "circles_3",
  "circles_4",
  "circles_5",
  "circles_6",
  "circles_7",
  "circles_8",
  "circles_9",

  "dragons_red",
  "dragons_green",
  "dragons_white",

  "flowers_1",
  "flowers_2",

  "winds_east",
  "winds_south",
  "winds_west",
  "winds_north",

];

function shuffle(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));

    // меняем местами
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

//Генерация типов плиток для текущей игры
//Функция принимает количество плиток, которые нужно сгенерировать, и возвращает массив с типами плиток. 
// Каждый тип плитки повторяется 4 раза, так как в игре обычно используется 4 одинаковые плитки каждого типа. 
// Затем массив перемешивается и обрезается до нужного количества плиток.

function generateTileTypes(count) {


  const maxTypes = TYPES.length * 4;
  let countTypes = 1

  if (count > maxTypes) {
    const extraTypes = Math.ceil((count - maxTypes) / maxTypes);
    countTypes += extraTypes;
  }
  
  const result = [];

  for (let i = 0; i < countTypes; i++) {
     TYPES.forEach(type => {
      for (let j = 0; j < 4; j++) {
        result.push(type);
      }
    });
  }


  return shuffle(result).slice(0, count);
}