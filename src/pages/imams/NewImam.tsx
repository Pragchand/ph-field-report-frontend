import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Box from "@mui/material/Box";
import TextField from "@mui/material/TextField";
import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import MenuItem from "@mui/material/MenuItem";
import Sidebar from "../../layout/Sidebar";
import toast from "react-hot-toast";
import axios from "axios";
import { AUTH_TOKEN_KEY } from "../../constants/storageKeys";

interface ImamData {
	imam_name: string;
	email_address: string;
	phone_number: string;
	region_id: number | null;
}

interface Region {
	region_id: number;
	region_name: string;
}

const NewImam = () => {
	const navigate = useNavigate();

	const [regions, setRegions] = useState<Region[]>([]);
	const [formData, setFormData] = useState<ImamData>({
		imam_name: "",
		email_address: "",
		phone_number: "",
		region_id: null,
	});

	useEffect(() => {
		(async () => {
			try {
				const token = localStorage.getItem(AUTH_TOKEN_KEY);
				if (!token) {
					localStorage.clear();
					window.location.href = "/";
					return;
				}
				const res = await fetch(
					`${import.meta.env.VITE_API_URL}/api/regions`,
					{
						headers: {
							"Content-Type": "application/json",
							Authorization: `Bearer ${token}`,
						},
					}
				);
				const data: Region[] = await res.json();
				setRegions(data);
			} catch (e) {
				console.error("Failed to load regions", e);
			}
		})();
	}, []);

	const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const { name, value } = e.target;

		setFormData((prev) => ({
			...prev,
			[name]:
				name === "region_id"
					? value === ""
						? null
						: Number(value)
					: value,
		}));
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();

		try {
			const token = localStorage.getItem(AUTH_TOKEN_KEY);
			if (!token) {
				localStorage.clear();
				window.location.href = "/";
				return;
			}

			await axios.post(
				`${import.meta.env.VITE_API_URL}/api/imams`,
				formData,
				{
					headers: {
						"Content-Type": "application/json",
						Authorization: `Bearer ${token}`,
					},
				}
			);

			toast.success("Imam created successfully!");
			navigate("/reachout/imams");
		} catch (error: any) {
			console.error(error);
			if (error.response?.data) {
				toast.error(`Failed: ${JSON.stringify(error.response.data)}`);
			} else {
				toast.error("Failed to create imam record.");
			}
		}
	};

	return (
		<Box sx={{ display: "flex", bgcolor: "#f5f5f5", minHeight: "100vh" }}>
			<Sidebar />

			<Box
				sx={{
					bgcolor: "#f5f5f5",
					position: "absolute",
					top: 0,
					right: 0,
					left: "260px",
					minHeight: "100vh",
					p: 2,
				}}
			>
				<Typography variant="h4" gutterBottom sx={{ mb: 2, mt: 4 }}>
					New Imam
				</Typography>
				<Paper
					elevation={4}
					sx={{ p: 4, borderRadius: 4, width: 800, m: 4 }}
				>
					<form onSubmit={handleSubmit}>
						<Grid container spacing={4}>
							<Grid size={{ xs: 12, sm: 6 }}>
								<TextField
									fullWidth
									label="Imam Name"
									name="imam_name"
									value={formData.imam_name}
									onChange={handleChange}
									required
								/>
							</Grid>

							<Grid size={{ xs: 12, sm: 6 }}>
								<TextField
									fullWidth
									label="Email Address"
									name="email_address"
									value={formData.email_address}
									onChange={handleChange}
									required
								/>
							</Grid>

							<Grid size={{ xs: 12, sm: 6 }}>
								<TextField
									fullWidth
									label="Phone Number"
									name="phone_number"
									value={formData.phone_number}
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
									value={formData.region_id || ""}
									onChange={handleChange}
									required
								>
									<MenuItem value="">
										Select a region
									</MenuItem>
									{regions.map((r) => (
										<MenuItem key={r.region_id} value={r.region_id}>
											{r.region_name}
										</MenuItem>
									))}
								</TextField>
							</Grid>
						</Grid>
						<Grid
							size={12}
							sx={{
								display: "flex",
								justifyContent: "flex-end",
								gap: 2,
								mt: 4,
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
								Create Imam
							</Button>
						</Grid>
					</form>
				</Paper>
			</Box>
		</Box>
	);
};

export default NewImam;
