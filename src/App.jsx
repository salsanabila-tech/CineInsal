import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Home from './pages/Home';
import Detail from './pages/Detail';
import MyList from './pages/Mylist';
import Search from './pages/Search';
import { MyListProvider } from './contexts/MyListContext';

export default function App() {
  return (
    <BrowserRouter>
      <MyListProvider>
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/detail/:id" element={<Detail />} />
          <Route path="/mylist" element={<MyList />} />
          <Route path="/search" element={<Search />} />
        </Routes>
      </MyListProvider>
    </BrowserRouter>
  );
}
