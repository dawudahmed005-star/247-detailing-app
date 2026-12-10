// Customer car photos (number plates blurred). Files: /images/work/<name>-800.webp and -1600.webp
export const PHOTOS = {
 "g63-black": {
  "w": 1600,
  "h": 2133,
  "alt": "Matte black Mercedes-AMG G 63 on a block-paved driveway after a wash"
 },
 "g63-black-front": {
  "w": 1600,
  "h": 2133,
  "alt": "Matte black Mercedes-AMG G 63 from the front, freshly cleaned"
 },
 "gle63-white": {
  "w": 1600,
  "h": 2133,
  "alt": "White Mercedes-AMG GLE with black wheels, washed and gleaming"
 },
 "macan-wheel": {
  "w": 1600,
  "h": 2133,
  "alt": "Dark blue Porsche Macan with bronze alloy wheels, wet and glossy after a wash"
 },
 "rrs-interior": {
  "w": 1600,
  "h": 2133,
  "alt": "Range Rover Sport interior with clean black leather seats and dashboard"
 },
 "911-interior": {
  "w": 1600,
  "h": 2133,
  "alt": "Porsche 911 Carrera interior with spotless black leather seats"
 },
 "polo-gti": {
  "w": 1600,
  "h": 2133,
  "alt": "White VW Polo GTI on a street after a valet"
 },
 "polo-gti-interior": {
  "w": 1600,
  "h": 2133,
  "alt": "VW Polo GTI interior with tartan seats and clean carpets"
 },
 "911-foam": {
  "w": 1600,
  "h": 2133,
  "alt": "Porsche 911 covered in snow foam in a garage"
 },
 "bentley-black": {
  "w": 1600,
  "h": 2133,
  "alt": "Black Bentley Continental GT on a driveway after a wash"
 },
 "bentley-blue": {
  "w": 1600,
  "h": 2133,
  "alt": "Dark blue Bentley Continental GT with a glossy finish"
 },
 "c-cab": {
  "w": 1600,
  "h": 2133,
  "alt": "Grey Mercedes C-Class Cabriolet after a valet"
 },
 "c-foam": {
  "w": 1600,
  "h": 2133,
  "alt": "Mercedes covered in snow foam during a pre-wash"
 },
 "c63-black": {
  "w": 1600,
  "h": 2133,
  "alt": "Black Mercedes-AMG C-Class with a mirror finish"
 },
 "carpet-before": {
  "w": 1600,
  "h": 2133,
  "alt": "Rear carpet covered in debris before an interior valet"
 },
 "door-after": {
  "w": 1600,
  "h": 2133,
  "alt": "The same door card clean and dressed after"
 },
 "door-before": {
  "w": 1600,
  "h": 1200,
  "alt": "Car door card covered in dirt and residue before cleaning"
 },
 "e63-after": {
  "w": 1600,
  "h": 2133,
  "alt": "The same Mercedes-AMG E63 clean and glossy after"
 },
 "e63-before": {
  "w": 1600,
  "h": 2133,
  "alt": "Mercedes-AMG E63 covered in leaves and dirt before cleaning"
 },
 "engine": {
  "w": 1600,
  "h": 1200,
  "alt": "Mercedes V8 engine bay after cleaning"
 },
 "f8": {
  "w": 1600,
  "h": 2133,
  "alt": "Black Ferrari F8 gleaming on a driveway after a detail"
 },
 "interior-dirty": {
  "w": 1600,
  "h": 2133,
  "alt": "Heavily soiled interior being cleaned"
 },
 "purosangue": {
  "w": 1600,
  "h": 2133,
  "alt": "Red Ferrari Purosangue in an underground car park after a detail"
 },
 "rrs-grey": {
  "w": 1600,
  "h": 2133,
  "alt": "Grey Range Rover Sport after a wash"
 },
 "rrs-red-front": {
  "w": 1600,
  "h": 2133,
  "alt": "Red Range Rover Sport shining in the sun after a valet"
 },
 "rrs-red-rear": {
  "w": 1600,
  "h": 2133,
  "alt": "Rear of a red Range Rover Sport after a valet"
 },
 "seats-after": {
  "w": 1600,
  "h": 2133,
  "alt": "Rear seats and carpets clean after an interior valet"
 },
 "vw-interior-1": {
  "w": 1600,
  "h": 2133,
  "alt": "Clean rear seats and carpets after an interior valet"
 },
 "vw-interior-2": {
  "w": 1600,
  "h": 2133,
  "alt": "Clean rear cabin after an interior valet"
 },
 "wheel-after": {
  "w": 1600,
  "h": 2133,
  "alt": "The same alloy wheel clean and glossy after"
 },
 "wheel-before": {
  "w": 1600,
  "h": 2133,
  "alt": "Dirty alloy wheel covered in brake dust before cleaning"
 },
 "x5-rear": {
  "w": 1600,
  "h": 2133,
  "alt": "Black BMW X5 freshly washed on a driveway"
 }
} as const;
export type PhotoName = keyof typeof PHOTOS;
