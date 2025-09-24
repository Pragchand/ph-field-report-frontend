import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Divider from "@mui/material/Divider";
import CircularProgress from "@mui/material/CircularProgress";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemText from "@mui/material/ListItemText";
import Link from "@mui/material/Link";
import axios from "axios";
import Sidebar from "../../layout/Sidebar";
import toast from "react-hot-toast";
import { AUTH_TOKEN_KEY } from "../../constants/storageKeys";
import FeedbackDialog from "../../components/FeedbackDialog";

interface FeedbackFile {
	id: number;
	file_url: string;
}


interface FeedbackItem {
	id: number;
	start_date?: string;
	end_date?: string;
	attendees_estimate?: number;
	amount?: number;
	notes?: string;
	created_at?: string;
	files?: FeedbackFile[];
}

interface EventDetail {
	assignment_id: number;
	event_id: number;
	event_name: string;
	month_name: string;
	planned_value: number;
	expected_amount_per_unit: number;
	total_expected_amount: number;
	actual_amount: number;
	status: string;
	// feedback_count / remaining may exist, but we don't rely on them here
}

export default function EmployeeEventDetails() {
	const { assignmentId } = useParams<{ assignmentId: string }>();
	const [loading, setLoading] = useState(true);
	const [detail, setDetail] = useState<EventDetail | null>(null);
	const [feedbacks, setFeedbacks] = useState<FeedbackItem[]>([]);
	const [dialogOpen, setDialogOpen] = useState(false);

	const authHeaders = () => {
		const token = localStorage.getItem(AUTH_TOKEN_KEY);
		return { Authorization: `Bearer ${token}` };
	};

	const fetchDetail = async () => {
		try {
			const token = localStorage.getItem(AUTH_TOKEN_KEY);
			if (!token) {
				localStorage.clear();
				window.location.href = "/";
				return;
			}
			const response = await axios.get(
				`${
					import.meta.env.VITE_API_URL
				}/api/employee-assignments/${assignmentId}`,
				{ headers: authHeaders() }
			);
			setDetail(response.data);
		} catch (err) {
			console.error(err);
			toast.error("Failed to fetch event details.");
		} finally {
			setLoading(false);
		}
	};

	const fetchFeedbacks = async () => {
		try {
			const token = localStorage.getItem(AUTH_TOKEN_KEY);
			if (!token) return;
			const response = await axios.get(
				`${
					import.meta.env.VITE_API_URL
				}/api/employee-feedback/assignment/${assignmentId}`,
				{ headers: authHeaders() }
			);
			setFeedbacks(response.data || []);
		} catch (err) {
			console.error(err);
			toast.error("Failed to load feedback history.");
		}
	};

	useEffect(() => {
		setLoading(true);
		fetchDetail();
		fetchFeedbacks();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [assignmentId]);

	if (loading) {
		return (
			<Box className="flex justify-center items-center h-screen">
				<CircularProgress />
			</Box>
		);
	}

	if (!detail) return <Typography>No event found.</Typography>;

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
				<Box
					display="flex"
					justifyContent="space-between"
					alignItems="center"
					flexWrap="wrap"
					my={3}
				>
					<Typography variant="h5" fontWeight="bold" color="black">
						Event Details
					</Typography>
				</Box>

				{/* Event summary card */}
				<Card sx={{ mb: 3 }}>
					<CardContent>
						<Typography variant="h6" gutterBottom>
							{detail.event_name} ({detail.month_name})
						</Typography>
						<Typography>Planned: {detail.planned_value}</Typography>
						<Typography>
							Expected per unit: {detail.expected_amount_per_unit}
						</Typography>
						<Typography>
							Total expected: {detail.total_expected_amount}
						</Typography>
						<Typography>
							Actual raised: {detail.actual_amount}
						</Typography>
						<Typography>Status: {detail.status}</Typography>

						<Box display="flex" justifyContent="flex-end" mt={2}>
							<Button
								variant="contained"
								onClick={() => setDialogOpen(true)}
								sx={{ borderRadius: 2 }}
							>
								+ Add Feedback
							</Button>
						</Box>
					</CardContent>
				</Card>

				{/* Unified feedback history (with files) */}
				<Typography variant="h6">My Feedback Submissions</Typography>
				<Divider sx={{ mb: 2 }} />

				{feedbacks.length === 0 ? (
					<Typography color="text.secondary">
						No feedback submitted yet.
					</Typography>
				) : (
					<List>
						{feedbacks.map((fb) => (
							<React.Fragment key={fb.id}>
								<ListItem alignItems="flex-start">
									<ListItemText
										primary={
											<>
												<Typography
													component="span"
													variant="body2"
													fontWeight={600}
												>
													{fb.start_date
														? new Date(
																fb.start_date
														  ).toLocaleString()
														: "-"}
												</Typography>
												{" → "}
												<Typography
													component="span"
													variant="body2"
													fontWeight={600}
												>
													{fb.end_date
														? new Date(
																fb.end_date
														  ).toLocaleString()
														: "-"}
												</Typography>
												{"  •  "}
												Amount: {fb.amount ?? "-"}
												{"  •  "}
												Attendees:{" "}
												{fb.attendees_estimate ?? "-"}
											</>
										}
										secondary={
											<>
												{fb.notes && (
													<Typography
														variant="body2"
														sx={{ mt: 0.5 }}
													>
														{fb.notes}
													</Typography>
												)}
												{fb.files?.length ? (
													<Box sx={{ mt: 1 }}>
														{fb.files.map((f) => (
															<Box key={f.id}>
																<Link
																	href={
																		f.file_url
																	}
																	target="_blank"
																	rel="noopener"
																	underline="hover"
																>
																	Attachment #
																	{f.id}
																</Link>
															</Box>
														))}
													</Box>
												) : null}
											</>
										}
									/>
								</ListItem>
								<Divider component="li" />
							</React.Fragment>
						))}
					</List>
				)}

				{/* Feedback dialog */}
				<FeedbackDialog
					employee_assignment_id={Number(assignmentId)}
					open={dialogOpen}
					onClose={() => setDialogOpen(false)}
					onSubmitted={() => {
						toast.success("Feedback submitted!");
						fetchDetail();
						fetchFeedbacks();
					}}
				/>
			</Box>
		</Box>
	);
}
