
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Calendar22 } from "@/components/ui/datepicker";
import { ProductTable } from "./ProductTable";
import { PiItemForm, ProformaInvoice as PIType, CreateProformaInvoicePayload } from "@/types";
import { useToast } from "@/hooks/use-toast";
import api from "@/lib/axios";

interface CreateInvoiceFormProps {
    onInvoiceCreated: (invoice: PIType) => void;
    formData: any;
    setFormData: (data: any) => void;
    pi_items: PiItemForm[];
    setPiItems: (items: PiItemForm[]) => void;
    isDuplicate: boolean;
}

export function CreateInvoiceForm({
    onInvoiceCreated,
    formData,
    setFormData,
    pi_items,
    setPiItems,
    isDuplicate
}: CreateInvoiceFormProps) {
    const { toast } = useToast();

    const updatePiItem = <K extends keyof PiItemForm>(
        index: number,
        field: K,
        value: PiItemForm[K]
    ) => {
        const updated = [...pi_items];
        const item = { ...updated[index], [field]: value };

        // 1. MAIN PRODUCT TOTAL (PURE)
        if (field === "unit" || field === "unit_price") {
            item.amount_in_usd =
                Number(item.unit || 0) * Number(item.unit_price || 0);
        }

        // 2. FREIGHT TOTAL (PURE)
        if (field === "freight_unit" || field === "freight_unit_price") {
            item.freight_amount =
                Number(item.freight_unit || 0) *
                Number(item.freight_unit_price || 0);
        }

        // 3. INSURANCE TOTAL (PURE)
        if (field === "insurance_unit" || field === "insurance_unit_price") {
            item.insurance_amount =
                Number(item.insurance_unit || 0) *
                Number(item.insurance_unit_price || 0);
        }

        updated[index] = item;
        setPiItems(updated);
    };

    const calculateTotal = () => {
        return pi_items.reduce(
            (sum, p) =>
                sum +
                (p.amount_in_usd || 0) +
                (p.freight_amount || 0) +
                (p.insurance_amount || 0),
            0
        );
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        try {
            const payload: CreateProformaInvoicePayload = {
                pi_id: formData.proformaid,
                date: new Date(formData.date).toLocaleDateString('en-US', {
                    month: 'long',
                    day: '2-digit',
                    year: 'numeric',
                }),
                shipper: formData.shipper,
                consignee_name: formData.consignee,
                notify_party_name: formData.notifyParty,
                port_of_loading: formData.port_of_loading,
                port_of_discharge: formData.port_of_discharge,
                payment_term: formData.payment_term,
                term_condition: formData.term_condition,
                bank: formData.bank,
                account_number: formData.account_number,
                swift_code: formData.swift_code,
                total_price: calculateTotal(),
                pi_approver: "", // Default empty as per current structure
                items: (() => {
                    const flattened: any[] = [];
                    let currentItemNo = 1;

                    pi_items.forEach((p) => {
                        const mainProductItemNo = currentItemNo++;

                        // 1. Main Product
                        flattened.push({
                            description: p.description,
                            item_no: mainProductItemNo,
                            unit: p.unit,
                            unit_price: p.unit_price,
                            amount_in_usd: p.amount_in_usd || 0,
                            parent_items: undefined,
                            item_type: "PRODUCT"
                        });

                        // 2. Year of manufacture
                        flattened.push({
                            description: `${p.year_of_manufacture}`,
                            item_no: currentItemNo++,
                            unit: 1,
                            unit_price: 0,
                            amount_in_usd: 0,
                            parent_items: mainProductItemNo,
                            item_type: "YEAR"
                        });

                        // 3. Chassis
                        flattened.push({
                            description: `${p.chassis}`,
                            item_no: currentItemNo++,
                            unit: 1,
                            unit_price: 0,
                            amount_in_usd: 0,
                            parent_items: mainProductItemNo,
                            item_type: "CHASSIS"
                        });

                        // 4. HS Code
                        flattened.push({
                            description: `${p.hs_code}`,
                            item_no: currentItemNo++,
                            unit: 0,
                            unit_price: 0,
                            amount_in_usd: 0,
                            parent_items: mainProductItemNo,
                            item_type: "HS_CODE"
                        });

                        // 5. Freight
                        if (p.freight_desc) {
                            flattened.push({
                                description: "Freight",
                                item_no: currentItemNo++,
                                unit: p.freight_unit || 0,
                                unit_price: p.freight_unit_price || 0,
                                amount_in_usd: p.freight_amount || 0,
                                parent_items: mainProductItemNo,
                                item_type: "FREIGHT"
                            });
                        }

                        // 6. Insurance
                        if (p.insurance_desc) {
                            flattened.push({
                                description: "Insurance",
                                item_no: currentItemNo++,
                                unit: p.insurance_unit || 0,
                                unit_price: p.insurance_unit_price || 0,
                                amount_in_usd: p.insurance_amount || 0,
                                parent_items: mainProductItemNo,
                                item_type: "INSURANCE"
                            });
                        }
                    });
                    return flattened;
                })()
            };

            const response = await api.post('/proforma_invoices', payload);

            if (response.status === 200 || response.status === 201) {
                // Map backend response back to PIType if needed, or use payload for immediate update
                const newInvoice: PIType = {
                    id: payload.pi_id,
                    pi_id: payload.pi_id,
                    date: payload.date,
                    consignee: payload.consignee_name,
                    notifyParty: payload.notify_party_name,
                    shipper: payload.shipper,
                    totalPrice: payload.total_price,
                    status: "pending",
                    bank: payload.bank,
                    port_of_discharge: payload.port_of_discharge,
                    payment_term: payload.payment_term,
                    swift_code: payload.swift_code,
                    term_condition: payload.term_condition,
                    port_of_loading: payload.port_of_loading,
                    customer_confirm: "",
                    pi_approver: payload.pi_approver,
                    account_number: payload.account_number,
                    pi_items: pi_items.map((p, i) => ({
                        ...p,
                        id: `ITEM-${i}-${Date.now()}`,
                        pi_id: payload.pi_id,
                        item_no: i + 1,
                        freight: p.freight_desc
                            ? `${p.freight_desc} | ${p.freight_unit || 0} x ${p.freight_unit_price || 0}`
                            : "",
                        insurance: p.insurance_desc
                            ? `${p.insurance_desc} | ${p.insurance_unit || 0} x ${p.insurance_unit_price || 0}`
                            : "",
                    }))
                };

                onInvoiceCreated(newInvoice);

                toast({
                    title: "Invoice Created",
                    description: `Pro-forma Invoice ${payload.pi_id} has been created and synced with server`,
                });

                // 🔄 RESET FORM
                setFormData({
                    consignee: "",
                    notifyParty: "",
                    shipper: "",
                    proformaid: "",
                    date: "",
                    payment_term: "",
                    account_number: "",
                    swift_code: "",
                    bank: "",
                    term_condition: "",
                    port_of_discharge: "",
                    port_of_loading: "",
                });

                setPiItems([
                    {
                        description: "",
                        unit: 0,
                        unit_price: 0,
                        amount_in_usd: 0,
                        year_of_manufacture: "",
                        chassis: "",
                        hs_code: "",
                        freight_desc: "Freight",
                        freight_unit: 0,
                        freight_unit_price: 0,
                        freight_amount: 0,
                        insurance_desc: "Insurance",
                        insurance_unit: 0,
                        insurance_unit_price: 0,
                        insurance_amount: 0,
                    },
                ]);
            }
        } catch (error) {
            console.error("Error creating invoice:", error);
            toast({
                title: "Error",
                description: "Failed to create invoice on the server",
                variant: "destructive",
            });
        }
    };

    const addProduct = () => {
        setPiItems([
            ...pi_items,
            {
                description: "",
                unit: 0,
                unit_price: 0,
                amount_in_usd: 0,
                year_of_manufacture: "",
                chassis: "",
                hs_code: "",
                freight_desc: "Freight",
                freight_unit: 0,
                freight_unit_price: 0,
                freight_amount: 0,
                insurance_desc: "Insurance",
                insurance_unit: 0,
                insurance_unit_price: 0,
                insurance_amount: 0,
            },
        ]);
    };

    const removeProduct = (index: number) => {
        if (pi_items.length > 1) {
            setPiItems(pi_items.filter((_, i) => i !== index));
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="customerName">CONSIGNEE</Label>
                        <Textarea
                            id="customerName"
                            value={formData.consignee}
                            onChange={(e) =>
                                setFormData({ ...formData, consignee: e.target.value })
                            }
                            className="resize-none min-h-[100px]"
                            required
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="location">NOTIFY PARTY</Label>
                        <Textarea
                            id="location"
                            value={formData.notifyParty}
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    notifyParty: e.target.value,
                                })
                            }
                            className="resize-none min-h-[100px]"
                            required
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="shipper">SHIPPER & BENEFICIARY</Label>
                        <Textarea
                            id="shipper"
                            value={formData.shipper}
                            onChange={(e) =>
                                setFormData({ ...formData, shipper: e.target.value })
                            }
                            className="resize-none min-h-[100px]"
                            required
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="term_condition">TERM & CONDITION</Label>
                        <Textarea
                            id="term_condition"
                            value={formData.term_condition}
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    term_condition: e.target.value,
                                })
                            }
                            className="resize-none min-h-[100px]"
                            required
                        />
                    </div>
                </div>

                <div className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="proformaid">PRO-FORMA INVOICE ID {isDuplicate && "(ซ้ำ)"}</Label>
                        <Input
                            id="proformaid"
                            value={formData.proformaid}
                            onChange={(e) =>
                                setFormData({ ...formData, proformaid: e.target.value })
                            }
                            className={
                                formData.proformaid
                                    ? (isDuplicate
                                        ? "border-red-500 focus-visible:ring-red-500"
                                        : "border-green-500 focus-visible:ring-green-500")
                                    : ""
                            }
                            required
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="date">DATE</Label>
                        <Calendar22
                            date={formData.date ? new Date(formData.date) : undefined}
                            setDate={(date) =>
                                setFormData({
                                    ...formData,
                                    date: date ? new Date(date).toLocaleDateString('en-US', {
                                        month: 'long',
                                        day: '2-digit',
                                        year: 'numeric',
                                    })
                                        .toUpperCase() : "",
                                })
                            }
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="payment_term">PAYMENT TERM</Label>
                        <Input
                            id="payment_term"
                            value={formData.payment_term}
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    payment_term: e.target.value,
                                })
                            }
                            required
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="account_number">ACCOUNT NUMBER</Label>
                        <Input
                            id="account_number"
                            value={formData.account_number}
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    account_number: e.target.value,
                                })
                            }
                            required
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="swift_code">SWIFT CODE</Label>
                        <Input
                            id="swift_code"
                            value={formData.swift_code}
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    swift_code: e.target.value,
                                })
                            }
                            required
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="bank">BANK</Label>
                        <Textarea
                            id="bank"
                            value={formData.bank}
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    bank: e.target.value,
                                })
                            }
                            className="resize-none min-h-[100px]"
                            required
                        />
                    </div>
                </div>
            </div>
            <div>
                <Label htmlFor="port_of_loading">PORT OF LOADING</Label>
                <Input
                    id="port_of_loading"
                    value={formData.port_of_loading}
                    onChange={(e) =>
                        setFormData({
                            ...formData,
                            port_of_loading: e.target.value,
                        })
                    }
                    required
                />
            </div>
            <div>
                <Label htmlFor="port_of_discharge">PORT OF DISCHARGE</Label>
                <Input
                    id="port_of_discharge"
                    value={formData.port_of_discharge}
                    onChange={(e) =>
                        setFormData({
                            ...formData,
                            port_of_discharge: e.target.value,
                        })
                    }
                    required
                />
            </div>

            <ProductTable
                items={pi_items}
                updatePiItem={updatePiItem}
                calculateTotal={calculateTotal}
                addProduct={addProduct}
                removeProduct={removeProduct}
            />

            <Button type="submit" className="w-full">
                Create Pro-forma Invoice
            </Button>
        </form>
    );
}
