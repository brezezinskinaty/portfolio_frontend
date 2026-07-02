import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import Usuarios from './pages/Usuarios';
import Habilidades from './pages/Habilidades';
import Portfolios from './pages/Portfolios';
import Projetos from './pages/Projetos';
import Experiencias from './pages/Experiencias';
import Formacoes from './pages/Formacoes';
import './index.css';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/usuarios" element={<Usuarios />} />
        <Route path="/habilidades" element={<Habilidades />} />
        <Route path="/portfolios" element={<Portfolios />} />
        <Route path="/projetos" element={<Projetos />} />
        <Route path="/experiencias" element={<Experiencias />} />
        <Route path="/formacoes" element={<Formacoes />} />
      </Routes>
    </BrowserRouter>
  );
}
