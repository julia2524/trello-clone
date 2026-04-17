import React, { useEffect } from "react";
import styled, { createGlobalStyle } from "styled-components";
import {
  DragDropContext,
  Draggable,
  Droppable,
  DropResult,
} from "react-beautiful-dnd";
import { Snapshot, useRecoilState } from "recoil";
import { categoryState, IForm, IToDos, toDoState } from "./atom";
import { useForm } from "react-hook-form";

const GlobalStyle = createGlobalStyle`
  @import url('https://fonts.googleapis.com/css2?family=Open+Sans:ital,wght@0,300..800;1,300..800&display=swap');
  html, body, div, span, applet, object, iframe,
h1, h2, h3, h4, h5, h6, p, blockquote, pre,
a, abbr, acronym, address, big, cite, code,
del, dfn, em, img, ins, kbd, q, s, samp,
small, strike, strong, sub, sup, tt, var,
b, u, i, center,
dl, dt, dd, menu, ol, ul, li,
fieldset, form, label, legend,
table, caption, tbody, tfoot, thead, tr, th, td,
article, aside, canvas, details, embed,
figure, figcaption, footer, header, hgroup,
main, menu, nav, output, ruby, section, summary,
time, mark, audio, video {
  margin: 0;
  padding: 0;
  border: 0;
  font-size: 100%;
  font: inherit;
  vertical-align: baseline;
}
/* HTML5 display-role reset for older browsers */
article, aside, details, figcaption, figure,
footer, header, hgroup, main, menu, nav, section {
  display: block;
}
/* HTML5 hidden-attribute fix for newer browsers */
*[hidden] {
    display: none;
}
body {
  line-height: 1;
}
menu, ol, ul {
  list-style: none;
}
blockquote, q {
  quotes: none;
}
blockquote:before, blockquote:after,
q:before, q:after {
  content: '';
  content: none;
}
table {
  border-collapse: collapse;
  border-spacing: 0;
}
body {
    font-family: "Open Sans", sans-serif;
  font-optical-sizing: auto;
  font-weight: 300,600;
  font-style: normal;
  font-variation-settings:
    "wdth" 100;
    background-color: ${(props) => props.theme.bgColor};
}
* { box-sizing:border-box;}
a {
  text-decoration: none;
  color: inherit;
}
`;
const Wrapper = styled.div`
  display: flex;
  justify-content: flex-start;
  align-items: flex-start;
  padding: 30px 20px;
  height: 100vh;
  width: 100%;
  overflow-x: auto;
`;
const Board = styled.div`
  background-color: ${(props) => props.theme.boardColor};
  display: flex;
  flex-shrink: 0;
  width: 300px;
  min-height: 500px;
  max-height: 100vh;
  min-width: 400px;
  border-radius: 12px;
  margin: 0 20px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  flex-direction: column;
`;
const Card = styled.div`
  background-color: ${(props) => props.theme.cardBgColor};
  margin: 0 10px 8px 10px;
  text-align: center;
  padding: 15px;
  border-radius: 10px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  font-size: 16px;
  transition: background-color 0.2s ease-in-out;
  display: flex;
  justify-content: space-between;
  &:hover {
    background-color: #dcdde1;
  }
  span:last-child {
    transition: scale 0.1s ease-in-out;
    &:hover {
      scale: 2;
    }
  }
`;
const Title = styled.h3`
  font-size: 20px;
  font-weight: 600;
  text-align: center;
  margin-top: 10px;
  padding: 15px 20px;
  color: #172b4d;
`;
const Form = styled.form`
  width: 100%;
  padding: 10px;
  display: flex;
  flex-direction: column;
  gap: 3px;
`;
const Input = styled.input`
  width: 100%;
  border: none;
  padding: 10px 15px;
  border-radius: 5px;
  font-size: 14px;
  &:focus {
    outline: none;
    box-shadow: inset 0 0 0 2px ${(props) => props.theme.dragColor};
  }
`;
const Area = styled.div`
  flex-grow: 1;
  overflow-y: auto;

  background-color: transparent;
`;
const BoardArea = styled.div`
  padding: 0 10px;
  flex-shrink: 0;
`;
const Trash = styled.div<{ isDraggingOver: boolean }>`
  flex-shrink: 0;
  min-height: 140px;
  width: 200px;
  display: flex;
  justify-content: center;
  flex-direction: column;
  align-items: center;
  background-color: ${(props) =>
    props.isDraggingOver ? props.theme.dragColor : "transparent"};
  border-radius: 20px;
  span:first-child {
    font-size: 100px;
    margin-bottom: 10px;
  }
  span:nth-child(2) {
    color: ${(props) => (props.isDraggingOver ? "white" : "black")};
    margin-bottom: 10px;
  }
`;
const InvisiblePlaceholder = styled.div`
  display: none;
`;

function App() {
  const [toDos, setToDos] = useRecoilState<IToDos>(toDoState);
  const [category, setCategory] = useRecoilState<string[]>(categoryState);
  const { register, handleSubmit, setValue } = useForm<IForm>();
  useEffect(
    () => localStorage.setItem("savedToDos", JSON.stringify(toDos)),
    [toDos]
  );
  useEffect(
    () => localStorage.setItem("savedCategory", JSON.stringify(category)),
    [category]
  );
  const onDragEnd = ({ destination, source, type }: DropResult) => {
    if (!destination) return;
    if (destination.droppableId === "trash") {
      setCategory((allCategory) => {
        const copyCategory = [...allCategory];
        copyCategory.splice(source.index, 1);
        return copyCategory;
      });
      return;
    }

    if (type === "board") {
      setCategory((allCategory) => {
        const copyCategory = [...allCategory];
        const targetCategory = copyCategory[source.index];
        copyCategory.splice(source.index, 1);
        copyCategory.splice(destination.index, 0, targetCategory);
        return copyCategory;
      });
      return;
    }
    if (destination.droppableId === source.droppableId) {
      setToDos((allBoards) => {
        const targetBoard = [...allBoards[source.droppableId]];
        const targetCard = targetBoard[source.index];
        targetBoard.splice(source.index, 1);
        targetBoard.splice(destination.index, 0, targetCard);
        return { ...allBoards, [source.droppableId]: targetBoard };
      });
    } else {
      setToDos((allBoards) => {
        const sourceBoard = [...allBoards[source.droppableId]];
        const targetCard = sourceBoard[source.index];
        sourceBoard.splice(source.index, 1);
        const destinationBoard = [...allBoards[destination.droppableId]];
        destinationBoard.splice(destination.index, 0, targetCard);
        return {
          ...allBoards,
          [source.droppableId]: sourceBoard,
          [destination.droppableId]: destinationBoard,
        };
      });
    }
  };
  const onValidToDo = (data: IForm, boardId: string) => {
    const text = data[boardId];
    if (text === "") return;
    setToDos((allBoards) => {
      const newCard = { id: Date.now(), text };
      return { ...allBoards, [boardId]: [newCard, ...allBoards[boardId]] };
    });
    setValue(boardId, "");
  };
  const onDelete = (boardId: string, todoId: number) => {
    setToDos((allBoards) => {
      return {
        ...allBoards,
        [boardId]: allBoards[boardId].filter((todo) => todo.id !== todoId),
      };
    });
  };
  const onValidCategory = (data: any) => {
    const newCategory = data.category;
    if (newCategory === "" || category.includes(newCategory)) return;
    setCategory((allCategory) => [newCategory, ...allCategory]);

    setToDos((allBoards) => {
      return { [newCategory]: [], ...allBoards };
    });
    console.log(toDos);
    setValue("category", "");
  };
  return (
    <>
      <GlobalStyle />
      <Form onSubmit={handleSubmit((data) => onValidCategory(data))}>
        <Input
          type="text"
          {...register("category")}
          placeholder="Write a category you want..."
        />
      </Form>

      <DragDropContext onDragEnd={onDragEnd}>
        <Droppable droppableId="boards" direction="horizontal" type="board">
          {(provided) => (
            <>
              <Wrapper {...provided.droppableProps} ref={provided.innerRef}>
                <Droppable droppableId="trash" type="board">
                  {(provided, snapshot) => (
                    <Trash
                      {...provided.droppableProps}
                      ref={provided.innerRef}
                      isDraggingOver={snapshot.isDraggingOver}
                    >
                      <span>{snapshot.isDraggingOver ? "♻️" : "🗑️"}</span>
                      <span>Throw the board here</span>
                      <InvisiblePlaceholder>
                        {provided.placeholder}
                      </InvisiblePlaceholder>
                    </Trash>
                  )}
                </Droppable>
                {category.map((boardId, index) => (
                  <Draggable draggableId={boardId} key={boardId} index={index}>
                    {(provided) => (
                      <BoardArea
                        {...provided.draggableProps}
                        ref={provided.innerRef}
                        {...provided.dragHandleProps}
                      >
                        <Board>
                          <Title>{boardId}</Title>
                          <Form
                            onSubmit={handleSubmit((data) =>
                              onValidToDo(data, boardId)
                            )}
                          >
                            <Input
                              type="text"
                              {...register(boardId)}
                              placeholder="Write a something to do..."
                            />
                          </Form>
                          <Droppable droppableId={boardId} key={boardId}>
                            {(provided) => (
                              <Area
                                {...provided.droppableProps}
                                ref={provided.innerRef}
                              >
                                {toDos[boardId]?.map((todo, index) => (
                                  <Draggable
                                    key={todo.id}
                                    draggableId={todo.id.toString()}
                                    index={index}
                                  >
                                    {(provided) => (
                                      <Card
                                        {...provided.draggableProps}
                                        ref={provided.innerRef}
                                        {...provided.dragHandleProps}
                                      >
                                        <span>{todo.text}</span>
                                        <span
                                          onClick={() =>
                                            onDelete(boardId, todo.id)
                                          }
                                        >
                                          ❌
                                        </span>
                                      </Card>
                                    )}
                                  </Draggable>
                                ))}
                              </Area>
                            )}
                          </Droppable>
                        </Board>
                      </BoardArea>
                    )}
                  </Draggable>
                ))}
                {provided.placeholder}
              </Wrapper>
            </>
          )}
        </Droppable>
      </DragDropContext>
    </>
  );
}

export default App;
