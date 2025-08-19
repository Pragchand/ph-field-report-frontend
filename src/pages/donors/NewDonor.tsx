import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
	Box,
	TextField,
	Grid,
	Paper,
	MenuItem,
	Button,
	Typography,
} from "@mui/material";
import Sidebar from "../../layout/Sidebar";
import toast from "react-hot-toast";
import axios from "axios";
import { AUTH_TOKEN_KEY } from "../../constants/storageKeys";
import { LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";

interface DonorFormData {
	name: string;
	email: string;
	phone: string;
	address: string;
	region: string;
	state: string;
	city: string;
	password: string;
	avatar_url?: string;
	bio: string;
}

const Donors = () => {
	const navigate = useNavigate();
	const [formData, setFormData] = useState<DonorFormData>({
		name: "",
		email: "",
		phone: "",
		address: "",
		region: "",
		state: "",
		city: "",
		password: "",
		avatar_url: "",
		bio: "",
	});

	const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const { name, value } = e.target;
		setFormData((prev) => ({ ...prev, [name]: value }));
	};

	const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		if (e.target.files && e.target.files[0]) {
			setFormData((prev) => ({
				...prev,
				avatar_url: e.target.files![0].name,
			}));
		}
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();

		try {
			const token = localStorage.getItem(AUTH_TOKEN_KEY);
			if (!token) {
				toast.error("Token not found.");
				return;
			}

			await axios.post(
				`${import.meta.env.VITE_API_URL}/api/donors`,
				formData,
				{
					headers: {
						Authorization: `Bearer ${token}`,
					},
				}
			);

			toast.success("Donor added successfully!");
			navigate("/donors");
		} catch (error: any) {
			console.error(error);
			if (error.response?.data) {
				toast.error(`Failed: ${JSON.stringify(error.response.data)}`);
			} else {
				toast.error("Failed to add donor.");
			}
		}
	};

	return (
		<Box sx={{ minHeight: "100vh", bgcolor: "#f5f5f5", display: "flex" }}>
			<Sidebar />

			<Box
				sx={{
					bgcolor: "#f5f5f5",
					px: 2,
					py: 2,
					position: "absolute",
					top: 0,
					left: "260px",
					right: 0,
					minHeight: "100vh",
				}}
			>
				<Typography
					variant="h4"
					gutterBottom
					sx={{ mb: 1, mt: 4, ml: 22, color: "black" }}
				>
					New Donor
				</Typography>
				<Paper
					elevation={4}
					sx={{
						p: 4,
						borderRadius: 4,
						width: "100%",
						maxWidth: 800,
						mx: "auto",
					}}
				>
					<LocalizationProvider dateAdapter={AdapterDateFns}>
						<form onSubmit={handleSubmit}>
							<Grid container spacing={3}>
								<Grid size={{ xs: 12, sm: 6 }}>
									<TextField
										fullWidth
										label="Full Name"
										name="name"
										value={formData.name}
										onChange={handleChange}
										required
									/>
								</Grid>

								<Grid size={{ xs: 12, sm: 6 }}>
									<TextField
										fullWidth
										label="Email"
										name="email"
										type="email"
										value={formData.email}
										onChange={handleChange}
									/>
								</Grid>
								<Grid size={{ xs: 12, sm: 6 }}>
									<TextField
										multiline
										rows={3}
										fullWidth
										label="Bio"
										name="bio"
										value={formData.bio}
										onChange={handleChange}
									/>
								</Grid>
								<Grid size={{ xs: 12, sm: 6 }}>
									<TextField
										multiline
										rows={3}
										fullWidth
										label="Address"
										name="address"
										value={formData.address}
										onChange={handleChange}
										required
									/>
								</Grid>
								<Grid size={{ xs: 12, sm: 6 }}>
									<TextField
										fullWidth
										label="Phone Number"
										name="phone"
										value={formData.phone}
										onChange={handleChange}
										required
									/>
								</Grid>
								<Grid size={{ xs: 12, sm: 6 }}>
									<TextField
										select
										fullWidth
										label="Region"
										name="region"
										value={formData.region}
										onChange={handleChange}
									>
										<MenuItem value="north">North</MenuItem>
										<MenuItem value="south">South</MenuItem>
										<MenuItem value="east">East</MenuItem>
										<MenuItem value="west">West</MenuItem>
									</TextField>
								</Grid>
								<Grid size={{ xs: 12, sm: 6 }}>
									<TextField
										select
										fullWidth
										label="State"
										name="state"
										value={formData.state}
										onChange={handleChange}
									>
										<MenuItem value="state1">
											State 1
										</MenuItem>
										<MenuItem value="state2">
											State 2
										</MenuItem>
										<MenuItem value="state3">
											State 3
										</MenuItem>
										<MenuItem value="state4">
											State 4
										</MenuItem>
									</TextField>
								</Grid>
								<Grid size={{ xs: 12, sm: 6 }}>
									<TextField
										select
										fullWidth
										label="City"
										name="city"
										value={formData.city}
										onChange={handleChange}
									>
										<MenuItem value="city1">
											City 1
										</MenuItem>
										<MenuItem value="city2">
											City 2
										</MenuItem>
										<MenuItem value="city3">
											City 3
										</MenuItem>
										<MenuItem value="city4">
											City 4
										</MenuItem>
									</TextField>
								</Grid>
								<Grid size={{ xs: 12, sm: 6 }}>
									<TextField
										fullWidth
										name="avatar_url"
										type="file"
										onChange={handleFileChange}
									/>
								</Grid>
								<Grid size={{ xs: 12, sm: 6 }}>
									<TextField
										fullWidth
										label="Passowrd"
										name="password"
										type="password"
										value={formData.password}
										onChange={handleChange}
									/>
								</Grid>
							</Grid>
							<Grid
								size={{ xs: 12, sm: 12 }}
								sx={{
									display: "flex",
									justifyContent: "flex-end",
									gap: 2,
									mt: 2,
								}}
							>
								<Button
									variant="contained"
									onClick={() => navigate(-1)}
									sx={{
										backgroundColor: "#e9ecef",
										color: "#003f8a",
										fontWeight: 600,
										paddingY: 1,
										paddingX: 3,
										textTransform: "none",
										borderRadius: 5,
										"&:hover": {
											backgroundColor: "#ced4da",
										},
									}}
								>
									Cancel
								</Button>
								<Button
									variant="contained"
									type="submit"
									sx={{
										backgroundColor: "#003f8a",
										fontWeight: 600,
										paddingY: 1,
										paddingX: 3,
										textTransform: "none",
										borderRadius: 5,
										"&:hover": {
											backgroundColor: "#002e6b",
										},
									}}
								>
									Add Donor
								</Button>
							</Grid>
						</form>
					</LocalizationProvider>
				</Paper>
			</Box>
		</Box>
	);
};

export default Donors;
