import { atom } from "recoil";

export interface IToDo {
  id: number;
  text: string;
}
export interface IToDos {
  [key: string]: IToDo[];
}
export interface IForm {
  [key: string]: string;
}
export type BoardType = "TO_DO" | "DOING" | "DONE";

const localCategory = localStorage.getItem("savedCategory");
const savedCategory = JSON.parse(localCategory || '["TO_DO", "DOING", "DONE"]');

export const categoryState = atom<string[]>({
  key: "category",
  default: savedCategory,
});

const localToDos = localStorage.getItem("savedToDos");
const savedToDos = JSON.parse(localToDos || "{}");
const initialToDos: IToDos = {};
savedCategory.forEach((category: any) => {
  initialToDos[category] = savedToDos[category] || [];
});
export const toDoState = atom<IToDos>({
  key: "toDo",
  default: initialToDos,
});
