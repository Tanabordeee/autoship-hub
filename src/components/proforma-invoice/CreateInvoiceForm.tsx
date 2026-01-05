
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Calendar22 } from "@/components/ui/datepicker";
import { ProductTable } from "./ProductTable";
import { PiItemForm, ProformaInvoice as PIType } from "@/types";
import { useToast } from "@/hooks/use-toast";

interface CreateInvoiceFormProps {
    onInvoiceCreated: (invoice: PIType) => void;
    formData: any;
    setFormData: (data: any) => void;
    pi_items: PiItemForm[];
    setPiItems: (items: PiItemForm[]) => void;
}

export function CreateInvoiceForm({
    onInvoiceCreated,
    formData,
    setFormData,
    pi_items,
    setPiItems
}: CreateInvoiceFormProps) {
    const { toast } = useToast();

    const updatePiItem = <K extends keyof PiItemForm>(
        index: number,
        field: K,
        value: PiItemForm[K]
    ) => {
        const updated = [...pi_items];
        const item = { ...updated[index], [field]: value };

        // MAIN PRODUCT
        if (field === "unit" || field === "unit_price") {
            item.amount_in_usd =
                Number(item.unit || 0) * Number(item.unit_price || 0) +
                (item.freight_amount || 0) +
                (item.insurance_amount || 0);
        }

        // FREIGHT
        if (field === "freight_unit" || field === "freight_unit_price") {
            item.freight_amount =
                Number(item.freight_unit || 0) *
                Number(item.freight_unit_price || 0);
        }

        // INSURANCE
        if (field === "insurance_unit" || field === "insurance_unit_price") {
            item.insurance_amount =
                Number(item.insurance_unit || 0) *
                Number(item.insurance_unit_price || 0);
        }

        // TOTAL
        item.amount_in_usd =
            Number(item.unit || 0) * Number(item.unit_price || 0) +
            (item.freight_amount || 0) +
            (item.insurance_amount || 0); // Note: Current logic adds freight/insurance twice if not careful, keeping original logic for now

        updated[index] = item;
        setPiItems(updated);
    };

    const calculateTotal = () => {
        return pi_items.reduce((sum, p) => sum + p.amount_in_usd, 0);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        const piId = `PI-${Date.now()}`;

        const newInvoice: PIType = {
            id: piId,
            date: new Date().toISOString().split("T")[0],
            consignee: formData.consignee,
            notifyParty: formData.notifyParty,
            shipper: formData.shipper,
            totalPrice: calculateTotal(),

            pi_items: pi_items.map((p, i) => ({
                id: `ITEM-${i}-${Date.now()}`,
                pi_id: piId,
                item_no: i + 1,

                // 🔹 MAIN PRODUCT
                description: p.description,
                unit: p.unit,
                unit_price: p.unit_price,
                amount_in_usd: p.amount_in_usd,

                // 🔹 EXTRA INFO
                year_of_manufacture: p.year_of_manufacture,
                chassis: p.chassis,
                hs_code: p.hs_code,

                // 🔹 OPTIONAL (flatten ให้เป็น string)
                freight: p.freight_desc
                    ? `${p.freight_desc} | ${p.freight_unit || 0} x ${p.freight_unit_price || 0}`
                    : "",

                insurance: p.insurance_desc
                    ? `${p.insurance_desc} | ${p.insurance_unit || 0} x ${p.insurance_unit_price || 0}`
                    : "",

                // Detailed fields
                freight_desc: p.freight_desc,
                freight_unit: p.freight_unit,
                freight_unit_price: p.freight_unit_price,
                freight_amount: p.freight_amount,

                insurance_desc: p.insurance_desc,
                insurance_unit: p.insurance_unit,
                insurance_unit_price: p.insurance_unit_price,
                insurance_amount: p.insurance_amount,
            })),

            status: "pending",
            bank: formData.bank,
            port_of_discharge: formData.port_of_discharge,
            payment_term: formData.payment_term,
            swift_code: formData.swift_code,
            term_condition: formData.term_condition,
            port_of_loading: formData.port_of_loading,
            pi_id: formData.proformaid,
            customer_confirm: "",
            pi_approver: "",
            account_number: formData.account_number,
        };

        onInvoiceCreated(newInvoice);

        toast({
            title: "Invoice Created",
            description: `Pro-forma Invoice ${newInvoice.id} has been created`,
        });

        // 🔄 RESET FORM (Optional: handled by parent if needed, or clear here)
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
            },
        ]);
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
            },
        ]);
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
                        <Label htmlFor="proformaid">PRO-FORMA INVOICE ID</Label>
                        <Input
                            id="proformaid"
                            value={formData.proformaid}
                            onChange={(e) =>
                                setFormData({ ...formData, proformaid: e.target.value })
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
                                    date: date ? date.toISOString() : "",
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
            />

            <Button type="submit" className="w-full">
                Create Pro-forma Invoice
            </Button>
        </form>
    );
}
