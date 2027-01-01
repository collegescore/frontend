/**
Ratings type definition, can be expanded as needed to include more specific ratings, etc.
Used for college overall ratings as well as individual review ratings.
Empty when nobody has rated it.
*/
export interface Ratings {
  a11y_overall?: number | null;
  safety_overall?: number | null;
  inclusivity_overall?: number | null;
}
