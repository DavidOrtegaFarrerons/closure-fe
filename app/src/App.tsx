import { BrowserRouter, Route, Routes } from "react-router-dom";
import { ThemeProvider } from "./context/ThemeContext";
import { SvgDefs } from "./components/SvgDefs";
import { AppShell } from "./components/AppShell";
import { Home } from "./pages/Home";
import { PathsIndex } from "./pages/PathsIndex";
import { PathDetail } from "./pages/PathDetail";
import { MilestoneDetail } from "./pages/MilestoneDetail";
import { CreatePath } from "./pages/CreatePath";
import { Quiz } from "./pages/Quiz";
import { SealCeremony } from "./pages/SealCeremony";
import { Vault } from "./pages/Vault";
import { Certificate } from "./pages/Certificate";
import { Settings } from "./pages/Settings";

function App() {
  return (
    <ThemeProvider>
      <SvgDefs />
      <BrowserRouter>
        <Routes>
          <Route
            path="/"
            element={
              <AppShell>
                <Home />
              </AppShell>
            }
          />
          <Route
            path="/paths"
            element={
              <AppShell>
                <PathsIndex />
              </AppShell>
            }
          />
          <Route
            path="/paths/new"
            element={
              <AppShell>
                <CreatePath />
              </AppShell>
            }
          />
          <Route
            path="/paths/:pathId"
            element={
              <AppShell>
                <PathDetail />
              </AppShell>
            }
          />
          <Route
            path="/paths/:pathId/milestones/:milestoneId"
            element={
              <AppShell>
                <MilestoneDetail />
              </AppShell>
            }
          />
          <Route path="/paths/:pathId/milestones/:milestoneId/quiz" element={<Quiz />} />
          <Route path="/paths/:pathId/seal" element={<SealCeremony />} />
          <Route path="/paths/:pathId/certificate" element={<Certificate />} />
          <Route
            path="/vault"
            element={
              <AppShell>
                <Vault />
              </AppShell>
            }
          />
          <Route
            path="/settings"
            element={
              <AppShell>
                <Settings />
              </AppShell>
            }
          />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
