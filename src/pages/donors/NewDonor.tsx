import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Box from "@mui/material/Box";
import TextField from "@mui/material/TextField";
import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import MenuItem from "@mui/material/MenuItem";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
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
	state_id: string;
	city: string;
	profile_image?: string;
	bio: string;
	profession_id: number | "";
}

const Donors = () => {
	const navigate = useNavigate();
	const [regions, setRegions] = useState<any[]>([]);
	const [states, setStates] = useState<any[]>([]);
	const [professions, setProfessions] = useState<any[]>([]);

	const [formData, setFormData] = useState<DonorFormData>({
		name: "",
		email: "",
		phone: "",
		address: "",
		region_id: "",
		state_id: "",
		city: "",
		profile_image: "",
		bio: "",
		profession_id: "",
	});

	useEffect(() => {
		const fetchData = async () => {
			try {
				const token = localStorage.getItem(AUTH_TOKEN_KEY);
				const regionsResponse = await axios.get(
					`${import.meta.env.VITE_API_URL}/api/regions`,
					{ headers: { Authorization: `Bearer ${token}` } }
				);
				setRegions(regionsResponse.data);

				const professionsResponse = await axios.get(
					`${import.meta.env.VITE_API_URL}/api/professions`,
					{ headers: { Authorization: `Bearer ${token}` } }
				);
				setProfessions(professionsResponse.data);
			} catch (error) {
				console.error("Failed to fetch regions/professions", error);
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
				profile_image: e.target.files![0].name,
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

			// Convert IDs to numbers before sending
			const payload = {
				...formData,
				region_id: Number(formData.region_id),
				state_id: Number(formData.state_id),
				profession_id: formData.profession_id ? Number(formData.profession_id) : null,
			};

			console.log("Form Data: ", payload);

			await axios.post(
				`${import.meta.env.VITE_API_URL}/api/donors`,
				payload,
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
				console.log(`Failed: ${JSON.stringify(error.response.data)}`);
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
									<MenuItem value="">Select Region</MenuItem>
									{regions.map((r) => (
										<MenuItem key={r.region_id} value={r.region_id}>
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
									name="state_id"
									value={formData.state_id}
									onChange={handleChange}
									required
								>
									<MenuItem value="">Select State</MenuItem>
									{states.map((s) => (
										<MenuItem key={s.state_id} value={s.state_id}>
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
									select
									fullWidth
									label="Profession"
									name="profession_id"
									value={formData.profession_id}
									onChange={handleChange}
									required
								>
									<MenuItem value="">Select Profession</MenuItem>
									{professions.map((p) => (
										<MenuItem key={p.id} value={p.id}>
											{p.name}
										</MenuItem>
									))}
								</TextField>
							</Grid>
							<Grid size={{ xs: 12, sm: 6 }}>
								<TextField
									fullWidth
									name="profile_image"
									type="file"
									onChange={handleFileChange}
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
