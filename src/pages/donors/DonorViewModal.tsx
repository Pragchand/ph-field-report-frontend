import React from "react";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import Avatar from "@mui/material/Avatar";
import Divider from "@mui/material/Divider";
import { useTheme } from "@mui/material/styles";


interface Donor {
  id: number;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  city?: string;
  state_name?: string;
  region_name?: string;
  bio?: string;
  profile_image?: string | null;
  is_active?: boolean;
}

interface ModalViewProps {
  donor: Donor | null;
  open: boolean;
  onClose: () => void;
}

const InfoRow = ({ label, value }: { label: string; value?: string | number | null }) => (
  <Box width="100%" mb={1.5}>
    <Typography
      variant="subtitle2"
      color="textSecondary"
      sx={{ fontWeight: 600, mb: 0.5, textAlign: "left" }}
    >
      {label}
    </Typography>
    <Typography variant="body1" sx={{ fontWeight: 500, textAlign: "left" }}>
      {value ?? "N/A"}
    </Typography>
  </Box>
);

const ModalView: React.FC<ModalViewProps> = ({ donor, open, onClose }) => {
  const theme = useTheme();

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      PaperProps={{ sx: { borderRadius: 3 } }}
    >
      <DialogTitle
        sx={{
          textAlign: "center",
          fontWeight: "bold",
          fontSize: "1.2rem",
          pb: 0,
          pt: 3,
        }}
      >
        Donor Details
      </DialogTitle>

      <DialogContent
        dividers
        sx={{
          px: 4,
          pt: 2,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        {donor ? (
          <Box
            sx={{
              bgcolor: "#f9f9fb",
              borderRadius: 3,
              boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
              p: 4,
              width: "100%",
              maxWidth: 600,
            }}
          >
            {/* Avatar */}
            <Box sx={{ display: "flex", justifyContent: "center", mb: 3 }}>
              <Avatar
                src={donor.profile_image || undefined}
                alt={donor.name}
                sx={{
                  width: 120,
                  height: 120,
                  border: `4px solid ${theme.palette.primary.main}`,
                }}
              />
            </Box>

            {/* Name */}
            <Typography
              variant="h5"
              fontWeight="bold"
              gutterBottom
              textAlign="center"
              sx={{ mb: 2 }}
            >
              {donor.name}
            </Typography>

            <Divider
              sx={{
                mb: 3,
                mx: "auto",
                width: 60,
                borderBottomWidth: 3,
                borderColor: theme.palette.primary.main,
              }}
            />

            {/* Two-column layout without Grid */}
            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 3 }}>
              <Box flex={1} minWidth="45%">
                <InfoRow label="Email" value={donor.email} />
                <InfoRow label="Phone" value={donor.phone} />
                <InfoRow label="Address" value={donor.address} />
                <InfoRow label="City" value={donor.city} />
              </Box>

              <Box flex={1} minWidth="45%">
                <InfoRow label="Region" value={donor.region_name} />
                <InfoRow label="State" value={donor.state_name} />
                <InfoRow
                  label="Status"
                  value={donor.is_active ? "Active" : "Inactive"}
                />
              </Box>
            </Box>

            {/* Bio */}
            <Box mt={4} width="100%">
              <Typography
                variant="subtitle2"
                color="textSecondary"
                sx={{ fontWeight: 600, mb: 0.5, textAlign: "left" }}
              >
                Bio
              </Typography>
              <Typography
                variant="body2"
                sx={{ whiteSpace: "pre-wrap", textAlign: "left" }}
              >
                {donor.bio ?? "N/A"}
              </Typography>
            </Box>
          </Box>
        ) : (
          <Typography py={4} align="center">
            No donor selected.
          </Typography>
        )}
      </DialogContent>

      <DialogActions sx={{ px: 4, pb: 3 }}>
        <Button
          onClick={onClose}
          variant="contained"
          fullWidth
          sx={{ borderRadius: 2 }}
        >
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ModalView;
