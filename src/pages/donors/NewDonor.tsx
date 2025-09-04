import { useState, useEffect } from "react";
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
	region_id: string | number;
	state: string;
	city: string;
	avatar_url?: string;
	bio: string;
	password: string;
}

const Donors = () => {
	const navigate = useNavigate();
	const [regions, setRegions] = useState<any[]>([]);
	const [states, setStates] = useState<any[]>([]);

	const [formData, setFormData] = useState<DonorFormData>({
		name: "",
		email: "",
		phone: "",
		address: "",
		region_id: "",
		state: "",
		city: "",
		password: "",
		avatar_url: "",
		bio: "",
	});

	useEffect(() => {
		const fetchData = async () => {
			try {
				const token = localStorage.getItem(AUTH_TOKEN_KEY);
				const regionsResponse = await axios.get(
					`${import.meta.env.VITE_API_URL}/api/regions`,
					{ headers: { Authorization: `Bearer ${token}` } }
				);
				// console.log("Regions API Response:", regionsResponse.data);
				setRegions(regionsResponse.data);
			} catch (error) {
				console.error("Failed to fetch managers/regions", error);
			}
		};
		fetchData();
	}, []);

	useEffect(() => {
		if (formData.region_id) {
			const selectedRegion = regions.find(
				(r) => r.region_id === Number(formData.region_id)
			);
			setStates(selectedRegion?.states || []);
		} else {
			setStates([]);
		}
	}, [formData.region_id, regions]);

	const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const { name, value } = e.target;
		setFormData((prev) => ({ 
			...prev,
			[name]: name === "region_id" ? Number(value) : value,
		}));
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

			console.log("Form Data: ", formData);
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
				toast.error("Failed to add donor.");
				// toast.error(`Failed: ${JSON.stringify(error.response.data)}`);
				console.log(`Failed: ${JSON.stringify(error.response.data)}`)
			} else {
				toast.error("Failed to add donor.");
			}
		}
	};

	return (
		<Box>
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
									name="region_id"
									value={formData.region_id}
									onChange={handleChange}
									required
								>
									<MenuItem value="">
										Select Region
									</MenuItem>
									{regions.map((r) => (
										<MenuItem
											key={r.region_id}
											value={r.region_id}
										>
											{r.region_name}
										</MenuItem>
									))}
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
									required
								>
									<MenuItem value="">
										Select State
									</MenuItem>
									{states.map((s) => (
										<MenuItem
											key={s.state_id}
											value={s.state_id}
										>
											{s.state_name}
										</MenuItem>
									))}
								</TextField>
							</Grid>
							<Grid size={{ xs: 12, sm: 6 }}>
								<TextField
									fullWidth
									label="City"
									name="city"
									value={formData.city}
									onChange={handleChange}
								/>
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
	);
};
export default Donors;