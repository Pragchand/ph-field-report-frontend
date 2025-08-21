import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import { LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { ThemeProvider } from "./context/ThemeContext.tsx";
import { Toaster } from "react-hot-toast";

createRoot(document.getElementById("root")!).render(
	<StrictMode>
		<ThemeProvider>
			<LocalizationProvider dateAdapter={AdapterDateFns}>
				<Toaster position="bottom-center" reverseOrder={false} />
				<App />
			</LocalizationProvider>
		</ThemeProvider>
	</StrictMode>
);
