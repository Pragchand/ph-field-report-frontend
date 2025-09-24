import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Box from "@mui/material/Box";
import TextField from "@mui/material/TextField";
import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import MenuItem from "@mui/material/MenuItem";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import Sidebar from "../../layout/Sidebar";
import toast from "react-hot-toast";
import axios from "axios";
import { AUTH_TOKEN_KEY } from "../../constants/storageKeys";
import { LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";

interface InfluencerFormData {
	name: string;
	platform: string;
	followers: string;
	region: string;
	city: string;
	collaborationDate: string;
	niche: string;
	notes: string;
	attachment: string;
}

const NewOnlineInfluencers = () => {
	const navigate = useNavigate();
	const [formData, setFormData] = useState<InfluencerFormData>({
		name: "",
		platform: "",
		followers: "",
		region: "",
		city: "",
		collaborationDate: "",
		niche: "",
		notes: "",
		attachment: "",
	});

	const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const { name, value } = e.target;
		setFormData((prev) => ({ ...prev, [name]: value }));
	};

	const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		if (e.target.files && e.target.files[0]) {
			setFormData((prev) => ({
				...prev,
				attachment: e.target.files![0].name,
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

			const form = new FormData();
			form.append("name", formData.name);
			form.append("platform", formData.platform);
			form.append("followers", formData.followers);
			form.append("region", formData.region);
			form.append("city", formData.city);
			form.append("collaborationDate", formData.collaborationDate);
			form.append("niche", formData.niche);
			form.append("notes", formData.notes);

			const fileInput = document.querySelector<HTMLInputElement>(
				'input[name="attachment"]'
			);
			if (fileInput?.files?.[0]) {
				form.append("attachment", fileInput.files[0]);
			}

			await axios.post(
				`${import.meta.env.VITE_API_URL}/api/influencers`,
				form,
				{
					headers: {
						Authorization: `Bearer ${token}`,
						"Content-Type": "multipart/form-data",
					},
				}
			);

			toast.success("Influencer added successfully!");
			navigate("/influencers");
		} catch (error: any) {
			console.error(error);
			if (error.response?.data) {
				toast.error(`Failed: ${JSON.stringify(error.response.data)}`);
			} else {
				toast.error("Failed to add influencer.");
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
					New Online Influencer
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
										label="Influencer Name"
										name="name"
										value={formData.name}
										onChange={handleChange}
										required
									/>
								</Grid>

								<Grid size={{ xs: 12, sm: 6 }}>
									<TextField
										select
										fullWidth
										label="Platform"
										name="platform"
										value={formData.platform}
										onChange={handleChange}
										required
									>
										<MenuItem value="instagram">
											Instagram
										</MenuItem>
										<MenuItem value="youtube">
											YouTube
										</MenuItem>
										<MenuItem value="tiktok">
											TikTok
										</MenuItem>
										<MenuItem value="twitter">
											Twitter / X
										</MenuItem>
										<MenuItem value="facebook">
											Facebook
										</MenuItem>
									</TextField>
								</Grid>

								<Grid size={{ xs: 12, sm: 6 }}>
									<TextField
										fullWidth
										label="Followers"
										name="followers"
										type="number"
										value={formData.followers}
										onChange={handleChange}
										required
									/>
								</Grid>
								<Grid size={{ xs: 12, sm: 6 }}>
									<DatePicker
										label="Collaboration Date"
										value={
											formData.collaborationDate
												? new Date(
														formData.collaborationDate
												  )
												: null
										}
										onChange={(newValue) =>
											setFormData((prev) => ({
												...prev,
												collaborationDate: newValue
													? newValue
															.toISOString()
															.split("T")[0]
													: "",
											}))
										}
										slotProps={{
											textField: {
												fullWidth: true,
												required: true,
											},
										}}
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
										required
									>
										<MenuItem value="north">North</MenuItem>
										<MenuItem value="south">South</MenuItem>
										<MenuItem value="east">East</MenuItem>
										<MenuItem value="west">West</MenuItem>
									</TextField>
								</Grid>

								<Grid size={{ xs: 12, sm: 6 }}>
									<TextField
										fullWidth
										label="City"
										name="city"
										value={formData.city}
										onChange={handleChange}
										required
									/>
								</Grid>
								<Grid size={{ xs: 12, sm: 6 }}>
									<TextField
										fullWidth
										label="Niche (e.g., Food, Lifestyle, Islamic)"
										name="niche"
										value={formData.niche}
										onChange={handleChange}
									/>
								</Grid>
								<Grid size={{ xs: 12, sm: 6 }}>
									<TextField
										fullWidth
										label="Notes"
										name="notes"
										multiline
										rows={3}
										value={formData.notes}
										onChange={handleChange}
									/>
								</Grid>
								<Grid size={{ xs: 12, sm: 6 }}>
									<TextField
										fullWidth
										name="attachment"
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
									Add Donation
								</Button>
							</Grid>
						</form>
					</LocalizationProvider>
				</Paper>
			</Box>
		</Box>
	);
};

export default NewOnlineInfluencers;
