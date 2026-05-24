import { Navigate, Route, Routes } from "react-router-dom";
import { AppLayout } from "./layouts/AppLayout";
import { DashboardAdmin } from "./pages/DashboardAdmin";
import { Indicacoes } from "./pages/Indicacoes";
import { Estoque } from "./pages/Estoque";
import { Login } from "./pages/Login";
import { PainelVendedor } from "./pages/PainelVendedor";
import { Produtos } from "./pages/Produtos";
import { Vendas } from "./pages/Vendas";
import { VendedorDetalhe } from "./pages/VendedorDetalhe";
import { Vendedores } from "./pages/Vendedores";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/vendedor/:vendedorId" element={<PainelVendedor publicMode />} />
      <Route element={<AppLayout />}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<DashboardAdmin />} />
        <Route path="/vendedores" element={<Vendedores />} />
        <Route path="/vendedores/:vendedorId" element={<VendedorDetalhe />} />
        <Route path="/produtos" element={<Produtos />} />
        <Route path="/vendas" element={<Vendas />} />
        <Route path="/estoque" element={<Estoque />} />
        <Route path="/indicacoes" element={<Indicacoes />} />
        <Route path="/painel-vendedor" element={<PainelVendedor />} />
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
