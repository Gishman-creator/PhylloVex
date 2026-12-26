/** Real photos, reused under open licences. Attribution is shown on /credits. */
export const PHOTOS = {
  "armyworm-ear": {
    "alt": "Armyworm caterpillar feeding inside a maize cob",
    "by": "Ricard Busquets Reverte",
    "licence": "CC BY 4.0",
    "href": "https://www.inaturalist.org/observations/201378819"
  },
  "armyworm-leaf": {
    "alt": "Striped armyworm caterpillar on a green leaf",
    "by": "Helio Lourencini",
    "licence": "CC BY 4.0",
    "href": "https://www.inaturalist.org/observations/77866574"
  },
  "armyworm-maize": {
    "alt": "Armyworm caterpillar and droppings on a maize stem",
    "by": "iNaturalist contributor",
    "licence": "CC0",
    "href": "https://www.inaturalist.org/observations/120793143"
  },
  "bean-rust": {
    "alt": "Bean leaf covered in small rust-brown spots",
    "by": "Stephen Thorpe",
    "licence": "CC BY 4.0",
    "href": "https://www.inaturalist.org/observations/150099523"
  },
  "bean-rust-2": {
    "alt": "Close view of bean rust spots on a pale leaf",
    "by": "Jan Sheppard",
    "licence": "CC BY 4.0",
    "href": "https://www.inaturalist.org/observations/181404426"
  },
  "bean-rust-3": {
    "alt": "Yellowing bean leaves with dark rust spots",
    "by": "Zihao Wang",
    "licence": "CC BY 4.0",
    "href": "https://www.inaturalist.org/observations/313673076"
  },
  "beans": {
    "alt": "Young bean plant growing in dry soil",
    "by": "Swarochi Tathagath",
    "licence": "CC BY 4.0",
    "href": "https://www.inaturalist.org/observations/51769729"
  },
  "cassava": {
    "alt": "Healthy green cassava leaf",
    "by": "Mark Richman",
    "licence": "CC BY 4.0",
    "href": "https://www.inaturalist.org/observations/160924414"
  },
  "cassava-2": {
    "alt": "Small cassava plant among grasses",
    "by": "bernhard_hiller",
    "licence": "CC BY 4.0",
    "href": "https://www.inaturalist.org/observations/335592014"
  },
  "coffee": {
    "alt": "Coffee branch with green cherries",
    "by": "iNaturalist contributor",
    "licence": "CC0",
    "href": "https://www.inaturalist.org/observations/320865937"
  },
  "coffee-harvest": {
    "alt": "Three farmers picking coffee into a woven basket",
    "by": "Jameswasswa",
    "licence": "CC BY-SA 4.0",
    "href": "https://commons.wikimedia.org/wiki/File:Coffee_farmers_harvesting_ready_ripe_coffee_beans.jpg"
  },
  "coffee-rust": {
    "alt": "Glossy coffee leaf with bright yellow rust patches",
    "by": "iNaturalist contributor",
    "licence": "CC0",
    "href": "https://www.inaturalist.org/observations/64993202"
  },
  "coffee-rust-2": {
    "alt": "Coffee leaf dotted with yellow and orange rust",
    "by": "Robert Hoard",
    "licence": "CC BY 4.0",
    "href": "https://www.inaturalist.org/observations/405912313"
  },
  "coffee-rust-3": {
    "alt": "Orange rust powder on the underside of a coffee leaf",
    "by": "Jie-Hao Ou",
    "licence": "CC BY 4.0",
    "href": "https://www.inaturalist.org/observations/156368567"
  },
  "coffee-rust-4": {
    "alt": "Hand holding a coffee leaf with pale rust spots",
    "by": "iNaturalist contributor",
    "licence": "CC0",
    "href": "https://www.inaturalist.org/observations/395696057"
  },
  "farmer-hoeing": {
    "alt": "Farmer preparing red soil with a hoe beside a maize field",
    "by": "St Lucky R",
    "licence": "CC BY-SA 4.0",
    "href": "https://commons.wikimedia.org/wiki/File:Land_preparation_by_hand_hoe,_an_African_Culture.jpg"
  },
  "farmers-vegetables": {
    "alt": "Two farmers bending to tend a field of green vegetables",
    "by": "Njata123",
    "licence": "CC BY-SA 4.0",
    "href": "https://commons.wikimedia.org/wiki/File:04_Oswald_Mugisha_and_wife_at_work.jpg"
  },
  "field-visit": {
    "alt": "An adviser talking with two farmers in a green soya bean field",
    "by": "Emmanuel Ssekaggo",
    "licence": "CC BY-SA 4.0",
    "href": "https://commons.wikimedia.org/wiki/File:Muwanika_(Right)_sensitizinga_farmers_on_how_to_grow_soya_beans.jpg"
  },
  "hills": {
    "alt": "Green hills covered in fields above a small village",
    "by": "Adygrafix250",
    "licence": "CC BY 4.0",
    "href": "https://commons.wikimedia.org/wiki/File:Nyiragikokora_Bigogwe.jpg"
  },
  "lakeside-farms": {
    "alt": "Small farms and stacks of harvested sorghum beside a lake",
    "by": "Radosław Botev",
    "licence": "CC BY 3.0 PL",
    "href": "https://commons.wikimedia.org/wiki/File:Sorghum_harvest_at_the_shore_of_Lake_Hayq_Ethiopia.jpg"
  },
  "maize": {
    "alt": "Maize plants with broad green leaves",
    "by": "zebedeugalinha",
    "licence": "CC BY 4.0",
    "href": "https://www.inaturalist.org/observations/281732961"
  },
  "maize-field": {
    "alt": "Tall maize crop under a blue sky",
    "by": "Daniel McNair",
    "licence": "CC BY 4.0",
    "href": "https://www.inaturalist.org/observations/166502528"
  }
} as const;

export type PhotoName = keyof typeof PHOTOS;
