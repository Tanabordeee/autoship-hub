import { useState, Fragment } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import piImg from "@/assets/pi.JPG";
import Swal from "sweetalert2";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { Plus, Trash2, FileDown, Check, X } from "lucide-react";
import { Product, ProformaInvoice as PIType, PiItems as PIItemType } from "@/types";
import { Textarea } from "@/components/ui/textarea";
import { Calendar22 } from "@/components/ui/datepicker";
type PiItemForm = {
  description: string;
  unit: number;
  unit_price: number;
  amount_in_usd: number;

  year_of_manufacture: string;
  chassis: string;
  hs_code: string;

  freight_desc?: string;
  freight_unit?: number;
  freight_unit_price?: number;
  freight_amount?: number;

  insurance_desc?: string;
  insurance_unit?: number;
  insurance_unit_price?: number;
  insurance_amount?: number;
};
export default function ProformaInvoice() {
  const { toast } = useToast();
  const [invoices, setInvoices] = useState<PIType[]>(() => {
    const stored = localStorage.getItem("pap_proforma_invoices");
    return stored ? JSON.parse(stored) : [];
  });

  // const [formData, setFormData] = useState({
  //   consignee: "",
  //   notifyParty: "",
  //   shipper: "",
  //   proformaid: "",
  //   date: "",
  //   payment_term: "",
  //   account_number: "",
  //   swift_code: "",
  //   bank: "",
  //   term_condition: "",
  //   port_of_discharge: "",
  //   port_of_loading: "",
  // });

  const [formData, setFormData] = useState({
    consignee: "ABC Import Co., Ltd.",
    notifyParty: "ABC Import Co., Ltd.",
    shipper: "XYZ Exporter Ltd.",
    proformaid: "PI-2024-001",
    date: "2024-12-29",
    payment_term: "T/T 100% in advance",
    account_number: "123-456-7890",
    swift_code: "BKTHBKK",
    bank: "Bangkok Bank",
    term_condition: "All goods are sold as is",
    port_of_discharge: "Bangkok Port",
    port_of_loading: "Shanghai Port",
  });


  /*
    Omit คืออะไร?
    Omit<T, K>
    สร้าง type ใหม่จาก T
    ตัด key ออก เช่นอันนี้ตัด id ออก
  */
  // const [pi_items, setPiItems] = useState<PiItemForm[]>([
  //   {
  //     description: "",
  //     unit: 0,
  //     unit_price: 0,
  //     amount_in_usd: 0,
  //     year_of_manufacture: "",
  //     chassis: "",
  //     hs_code: "",
  //     freight_desc: "",
  //     freight_unit: 0,
  //     freight_unit_price: 0,
  //     freight_amount: 0,
  //     insurance_desc: "",
  //     insurance_unit: 0,
  //     insurance_unit_price: 0,
  //     insurance_amount: 0,
  //   },
  // ]);


  const [pi_items, setPiItems] = useState<PiItemForm[]>([
    {
      description: "Used Toyota Hilux Pickup Truck",
      unit: 1,
      unit_price: 25000,
      amount_in_usd: 25000,

      year_of_manufacture: "2020",
      chassis: "JT1234567890ABC",
      hs_code: "8703.23",

      freight_desc: "Sea Freight",
      freight_unit: 1,
      freight_unit_price: 1500,
      freight_amount: 1500,

      insurance_desc: "Marine Insurance",
      insurance_unit: 1,
      insurance_unit_price: 300,
      insurance_amount: 300,
    },
  ]);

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
      (item.insurance_amount || 0);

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
    };

    const updatedInvoices = [...invoices, newInvoice];
    setInvoices(updatedInvoices);

    localStorage.setItem(
      "pap_proforma_invoices",
      JSON.stringify(updatedInvoices)
    );

    toast({
      title: "Invoice Created",
      description: `Pro-forma Invoice ${newInvoice.id} has been created`,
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
      },
    ]);
  };

  const handleAction = async (id: string, action: "accept" | "reject") => {
    // 🔴 กรณี Reject → ทำเหมือนเดิม
    if (action === "reject") {
      const updated = invoices.map((inv) =>
        inv.id === id ? { ...inv, status: "rejected" } : inv
      ) as PIType[];

      setInvoices(updated);
      localStorage.setItem("pap_proforma_invoices", JSON.stringify(updated));

      toast({
        title: "Invoice Rejected",
        description: `Pro-forma Invoice ${id} has been rejected`,
        variant: "destructive",
      });

      return;
    }

    // 🟢 กรณี Accept → เปิด Swal ให้เลือก approver
    const { value } = await Swal.fire({
      title: "Approve Pro-forma Invoice",
      html: `
      <div style="display:flex; flex-direction:column;">
      <label class="swal2-label">PI Approver <span style="color:red">*</span></label>
      <select id="piApprover" class="swal2-select"   style="
    background-color: #f9fafb;
    border: 1px solid #d1d5db;
    color: #111827;
  ">
        <option value="">Select PI Approver</option>
        <option value="alice">Alice</option>
        <option value="bob">Bob</option>
      </select>
      </div>

      <div style="margin-top:15px">
        <label class="swal2-label">
        Customer Approver (optional)
      </label>
      <select id="customerApprover" class="swal2-select"
      style="
    background-color: #f9fafb;
    border: 1px solid #d1d5db;
    color: #111827;
  ">
        <option value="">Optional</option>
        <option value="customer_a">Customer A</option>
        <option value="customer_b">Customer B</option>
      </select>
      </div>
    `,
      showCancelButton: true,
      focusConfirm: false,
      preConfirm: () => {
        const piApprover = (
          document.getElementById("piApprover") as HTMLSelectElement
        )?.value;

        const customerApprover = (
          document.getElementById("customerApprover") as HTMLSelectElement
        )?.value;

        if (!piApprover) {
          Swal.showValidationMessage("PI Approver is required");
          return;
        }

        return {
          piApprover,
          customerApprover,
        };
      },
    });

    // ถ้ากด cancel
    if (!value) return;

    // ✅ Update invoice
    const updated = invoices.map((inv) =>
      inv.id === id
        ? {
          ...inv,
          status: "accepted",
          piApprover: value.piApprover,
          customerApprover: value.customerApprover || undefined,
        }
        : inv
    ) as PIType[];

    setInvoices(updated);
    localStorage.setItem("pap_proforma_invoices", JSON.stringify(updated));

    toast({
      title: "Invoice Accepted",
      description: `PI ${id} approved by ${value.piApprover}`,
    });
  };

  return (
    <AppLayout allowedRoles={["employee", "admin"]}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Pro-forma Invoice
          </h1>
          <p className="text-muted-foreground">
            Create and manage pro-forma invoices
          </p>
        </div>
        <div className="flex justify-between gap-5">
          <Card>
            <CardHeader>
              <CardTitle>Create New Invoice</CardTitle>
              <CardDescription>
                Fill in the details to generate a pro-forma invoice
              </CardDescription>
            </CardHeader>
            <CardContent>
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
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label>Products</Label>
                  </div>

                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Description</TableHead>
                        <TableHead>Unit</TableHead>
                        <TableHead>Unit Price</TableHead>
                        <TableHead>Amount (USD)</TableHead>
                        <TableHead className="w-10" />
                      </TableRow>
                    </TableHeader>

                    <TableBody>
                      {pi_items.map((item, index) => (
                        <Fragment key={index}>
                          {/* 🔹 MAIN PRODUCT ROW */}
                          <TableRow>
                            <TableCell>
                              <Input
                                placeholder="Product description"
                                value={item.description}
                                onChange={(e) =>
                                  updatePiItem(index, "description", e.target.value)
                                }
                              />
                            </TableCell>

                            <TableCell>
                              <Input
                                type="number"
                                value={item.unit}
                                onChange={(e) =>
                                  updatePiItem(index, "unit", Number(e.target.value))
                                }
                              />
                            </TableCell>

                            <TableCell>
                              <Input
                                type="number"
                                value={item.unit_price}
                                onChange={(e) =>
                                  updatePiItem(index, "unit_price", Number(e.target.value))
                                }
                              />
                            </TableCell>

                            <TableCell>

                              <TableCell className="font-medium">
                                ${(item.amount_in_usd || 0).toLocaleString()}
                              </TableCell>
                            </TableCell>
                          </TableRow>

                          {/* 🔸 Year of Manufacture */}
                          <TableRow>
                            <TableCell colSpan={6}>
                              <Input
                                placeholder="Year of Manufacture"
                                value={item.year_of_manufacture}
                                onChange={(e) =>
                                  updatePiItem(index, "year_of_manufacture", e.target.value)
                                }
                              />
                            </TableCell>
                          </TableRow>

                          {/* 🔸 Chassis */}
                          <TableRow>
                            <TableCell colSpan={6}>
                              <Input
                                placeholder="Chassis"
                                value={item.chassis}
                                onChange={(e) =>
                                  updatePiItem(index, "chassis", e.target.value)
                                }
                              />
                            </TableCell>
                          </TableRow>

                          {/* 🔹 FREIGHT ROW (6 columns) */}
                          <TableRow>
                            <TableCell>
                              <Input
                                placeholder="Freight"
                                value={item.freight_desc}
                                onChange={(e) =>
                                  updatePiItem(index, "freight_desc", e.target.value)
                                }
                              />
                            </TableCell>

                            <TableCell>
                              <Input
                                type="number"
                                placeholder="Unit"
                                value={item.freight_unit}
                                onChange={(e) =>
                                  updatePiItem(index, "freight_unit", Number(e.target.value))
                                }
                              />
                            </TableCell>


                            <TableCell>
                              <Input
                                type="number"
                                placeholder="Unit Price"
                                value={item.freight_unit_price}
                                onChange={(e) =>
                                  updatePiItem(index, "freight_unit_price", Number(e.target.value))
                                }
                              />
                            </TableCell>

                            <TableCell className="font-medium">
                              ${(item.freight_amount || 0).toLocaleString()}
                            </TableCell>

                            <TableCell />
                          </TableRow>

                          {/* 🔹 INSURANCE ROW (6 columns) */}
                          <TableRow>
                            <TableCell>
                              <Input
                                placeholder="Insurance"
                                value={item.insurance_desc}
                                onChange={(e) =>
                                  updatePiItem(index, "insurance_desc", e.target.value)
                                }
                              />
                            </TableCell>

                            <TableCell>
                              <Input
                                type="number"
                                placeholder="Unit"
                                value={item.insurance_unit}
                                onChange={(e) =>
                                  updatePiItem(index, "insurance_unit", Number(e.target.value))
                                }
                              />
                            </TableCell>
                            <TableCell>
                              <Input
                                type="number"
                                placeholder="Unit Price"
                                value={item.insurance_unit_price}
                                onChange={(e) =>
                                  updatePiItem(index, "insurance_unit_price", Number(e.target.value))
                                }
                              />
                            </TableCell>

                            <TableCell className="font-medium">
                              ${(item.insurance_amount || 0).toLocaleString()}
                            </TableCell>

                            <TableCell />
                          </TableRow>

                          {/* 🔸 HS CODE */}
                          <TableRow>
                            <TableCell colSpan={6}>
                              <Input
                                placeholder="HS CODE"
                                value={item.hs_code}
                                onChange={(e) =>
                                  updatePiItem(index, "hs_code", e.target.value)
                                }
                              />
                            </TableCell>
                          </TableRow>
                        </Fragment>
                      ))}
                    </TableBody>
                  </Table>

                  <div className="flex justify-end">
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground">
                        Total Amount
                      </p>
                      <p className="text-2xl font-bold">
                        ${calculateTotal().toLocaleString()}
                      </p>
                    </div>
                  </div>
                </div>

                <Button type="submit" className="w-full">
                  Create Pro-forma Invoice
                </Button>
              </form>
            </CardContent>
          </Card>
          <Card className="w-[50%]">
            <CardHeader>
              <CardTitle>Example Pro-forma Invoice</CardTitle>
            </CardHeader>

            <CardContent className="p-5">
              <img
                src={piImg}
                alt="PI Example"
                className="w-full h-full object-contain"
              />
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Invoice List</CardTitle>
            <CardDescription>Manage your created invoices</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Invoice ID</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {invoices.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={7}
                      className="text-center text-muted-foreground"
                    >
                      No invoices created yet
                    </TableCell>
                  </TableRow>
                ) : (
                  invoices.map((invoice) => (
                    <TableRow key={invoice.id}>
                      <TableCell className="font-medium">
                        {invoice.id}
                      </TableCell>
                      <TableCell>{invoice.date}</TableCell>
                      <TableCell>{invoice.consignee}</TableCell>
                      <TableCell>{invoice.notifyParty}</TableCell>
                      <TableCell>
                        ${invoice.totalPrice.toLocaleString()}
                      </TableCell>
                      <TableCell>
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${invoice.status === "pending"
                            ? "bg-yellow-100 text-yellow-800"
                            : invoice.status === "accepted"
                              ? "bg-green-100 text-green-800"
                              : "bg-red-100 text-red-800"
                            }`}
                        >
                          {invoice.status.charAt(0).toUpperCase() +
                            invoice.status.slice(1)}

                        </span>
                      </TableCell>
                      <TableCell>
                        {invoice.status === "pending" && (
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleAction(invoice.id, "accept")}
                            >
                              <Check className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleAction(invoice.id, "reject")}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                            <Button size="sm" variant="outline">
                              <FileDown className="h-4 w-4" />
                            </Button>
                          </div>
                        )}
                        {invoice.status === "accepted" && (
                          <>
                            <Button size="sm" variant="outline">
                              <FileDown className="h-2 w-2" />
                            </Button>
                          </>
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
