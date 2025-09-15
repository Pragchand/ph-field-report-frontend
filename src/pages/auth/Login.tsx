import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Box, TextField, Typography, Paper, Button } from "@mui/material";
import axios from "axios";
import { AUTH_TOKEN_KEY, AUTH_USER_KEY } from "../../constants/storageKeys";

const Login = () => {
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [error, setError] = useState("");

	const navigate = useNavigate();

	const handleLogin = async () => {
		if (!email || !password) {
			setError("Please enter both email and password.");
			return;
		}

		try {
			setError("");
			const { data } = await axios.post(
				`${import.meta.env.VITE_API_URL}/api/login`,
				{ email, password }
			);

			localStorage.setItem(AUTH_TOKEN_KEY, data.token);
			localStorage.setItem(AUTH_USER_KEY, data.user.role);
			// localStorage.setItem(AUTH_USER_KEY,
			// 	JSON.stringify({
			// 		id: data.user.id,
			// 		email: data.user.email,
			// 		role: data.user.role,
			// 		name: data.user.name,
			// 	})
			// );

			navigate("/dashboard");
		} catch (err: any) {
			if (err?.response?.data?.detail) {
				setError(err.response.data.detail);
			} else {
				setError("Login failed. Please try again.");
			}
		}
	};

	return (
		<Box
			sx={{
				position: "fixed",
				top: "50%",
				left: "50%",
				transform: "translate(-50%, -50%)",
				bgcolor: "#988e8eff",
				width: "100%",
				height: "100%",
				display: "flex",
				flexDirection: "column",
				alignItems: "center",
				justifyContent: "center",
				px: 2,
			}}
		>
			<Box mb={1}>
				<img
					src="/branding-logo.png"
					alt="Logo"
					style={{ width: "150px" }}
				/>
			</Box>

			<Typography variant="h5" fontWeight="bold" mb={3}>
				PH Field Report
			</Typography>

			<Paper
				elevation={4}
				sx={{
					p: 4,
					borderRadius: 2,
					width: "100%",
					maxWidth: 400,
					textAlign: "center",
				}}
			>
				<Typography variant="h5" fontWeight="bold" mb={2}>
					Login
				</Typography>

				{error && (
					<Typography color="error" mb={2} fontSize={14}>
						{error}
					</Typography>
				)}

				<TextField
					fullWidth
					label="Email"
					variant="outlined"
					value={email}
					onChange={(e) => setEmail(e.target.value)}
					margin="normal"
					sx={{
						"& input:-webkit-autofill": {
							WebkitBoxShadow: "0 0 0 1000px white inset",
							WebkitTextFillColor: "black",
							caretColor: "black",
						},
					}}
				/>
				<TextField
					fullWidth
					label="Password"
					type="password"
					value={password}
					onChange={(e) => setPassword(e.target.value)}
					margin="normal"
					onKeyDown={(e) => {
						if (e.key === "Enter") {
						handleLogin();
						}
					}}
				/>

				<Button
					fullWidth
					variant="contained"
					type="button"
					sx={{ mt: 3 }}
					onClick={handleLogin}
				>
					Login
				</Button>

				{/* <Typography mt={3} fontSize={14}>
					Not registered?{" "}
					<Link component={RouterLink} to="/signup">
						Click here to register
					</Link>
				</Typography> */}
			</Paper>
		</Box>
	);
};

export default Login;
