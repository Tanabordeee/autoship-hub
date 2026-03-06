import { useEffect, useState } from "react";
import api from "@/lib/axios";
import { CheckCircle, XCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface PiItem {
    id: number;
    description: string;

    vehicle_register_id?: number | null;
    booking_id?: number | null;
    si_id?: number | null;
    bl_id?: number | null;
    insurance_id?: number | null;
    commercial_invoice_id?: number | null;
    bv_id?: number | null;
}

const statusFields = [
    { label: "Vehicle Register", key: "vehicle_register_id" },
    { label: "Booking", key: "booking_id" },
    { label: "SI", key: "si_id" },
    { label: "BL", key: "bl_id" },
    { label: "Insurance", key: "insurance_id" },
    { label: "Commercial Invoice", key: "commercial_invoice_id" },
    { label: "BV", key: "bv_id" },
] as const;

export default function ChassisStatus({ piId }: { piId: number }) {
    const [items, setItems] = useState<PiItem[]>([]);
    const [view, setView] = useState<"summary" | "list" | "detail">("summary");
    const [selected, setSelected] = useState<PiItem | null>(null);

    const fetchData = async () => {
        const res = await api.get(`/pi_items/${piId}`);
        setItems(res.data);
    };

    useEffect(() => {
        if (piId) fetchData();
    }, [piId]);

    const booked = items.filter((i) => i.booking_id).length;

    return (
        <>
            {/* Apple Style Summary Widget */}
            {view === "summary" && (
                <motion.div
                    whileHover={{ scale: 1.07 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setView("list")}
                    className="w-[82px] h-[82px] rounded-3xl bg-white/70 backdrop-blur-xl border border-gray-200 shadow-md flex flex-col items-center justify-center cursor-pointer"
                >
                    <div className="text-lg font-semibold tracking-tight">
                        {booked}/{items.length}
                    </div>
                    <div className="text-[11px] text-gray-500">Chassis</div>
                </motion.div>
            )}

            <AnimatePresence>

                {/* LIST MODAL */}
                {view === "list" && (
                    <motion.div
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm p-4"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                    >
                        <motion.div
                            initial={{ y: 40, opacity: 0, scale: 0.96 }}
                            animate={{ y: 0, opacity: 1, scale: 1 }}
                            exit={{ y: 20, opacity: 0 }}
                            transition={{ type: "spring", stiffness: 200, damping: 22 }}
                            className="w-full max-w-md bg-white/90 backdrop-blur-xl rounded-3xl shadow-2xl border border-gray-200 p-6"
                        >
                            <h2 className="text-lg font-semibold mb-4 tracking-tight">
                                Select Chassis
                            </h2>

                            <div className="space-y-2 max-h-[320px] overflow-y-auto pr-1">

                                {items.map((item) => (
                                    <motion.div
                                        key={item.id}
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.98 }}
                                        onClick={() => {
                                            setSelected(item);
                                            setView("detail");
                                        }}
                                        className="px-4 py-3 rounded-xl border bg-white hover:bg-gray-50 transition cursor-pointer text-sm"
                                    >
                                        {item.description}
                                    </motion.div>
                                ))}

                            </div>

                            <button
                                onClick={() => setView("summary")}
                                className="mt-6 text-xs text-gray-500 hover:text-gray-800 transition"
                            >
                                Close
                            </button>

                        </motion.div>
                    </motion.div>
                )}

                {/* DETAIL MODAL */}
                {view === "detail" && selected && (
                    <motion.div
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm p-4"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                    >
                        <motion.div
                            initial={{ y: 40, opacity: 0, scale: 0.96 }}
                            animate={{ y: 0, opacity: 1, scale: 1 }}
                            exit={{ y: 20, opacity: 0 }}
                            transition={{ type: "spring", stiffness: 200, damping: 22 }}
                            className="w-full max-w-md bg-white/90 backdrop-blur-xl rounded-3xl shadow-2xl border border-gray-200 p-6"
                        >

                            <h2 className="text-sm font-semibold mb-5 tracking-tight text-gray-900">
                                {selected.description}
                            </h2>

                            <div className="space-y-2">

                                {statusFields.map((field) => (
                                    <StatusRow
                                        key={field.key}
                                        label={field.label}
                                        status={!!selected[field.key]}
                                    />
                                ))}

                            </div>

                            <button
                                onClick={() => setView("list")}
                                className="mt-6 text-xs text-gray-500 hover:text-gray-800 transition"
                            >
                                Back
                            </button>

                        </motion.div>
                    </motion.div>
                )}

            </AnimatePresence>
        </>
    );
}

function StatusRow({ label, status }: { label: string; status: boolean }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-between px-4 py-2 rounded-xl border bg-gray-50"
        >
            <span className="text-sm text-gray-700">{label}</span>

            {status ? (
                <CheckCircle size={18} className="text-green-500" />
            ) : (
                <XCircle size={18} className="text-red-400" />
            )}
        </motion.div>
    );
}