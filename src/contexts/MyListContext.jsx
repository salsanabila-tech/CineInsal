import React, { createContext, useContext, useEffect, useState } from 'react';

const MyListContext = createContext();

export function MyListProvider({ children }) {
  const [myList, setMyList] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('myList') || '[]');
    } catch (e) {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('myList', JSON.stringify(myList));
    } catch (e) {
      // ignore
    }
  }, [myList]);

  const add = (id) => setMyList((prev) => (prev.includes(id) ? prev : [id, ...prev]));
  const remove = (id) => setMyList((prev) => prev.filter((x) => x !== id));
  const toggle = (id) => (myList.includes(id) ? remove(id) : add(id));
  const has = (id) => myList.includes(id);

  return <MyListContext.Provider value={{ myList, add, remove, toggle, has }}>{children}</MyListContext.Provider>;
}

export function useMyList() {
  return useContext(MyListContext);
}
