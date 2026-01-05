import { ProformaInvoice as PIType } from "@/types";
import { Fragment } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";

export default function ExampleInvoice({ invoice }: { invoice: PIType }) {
    return (
        <Card>
            <CardContent className="text-[12px]">
                <div className="m-2">
                    <h2 className="text-blue-500 underline font-bold">ORIGINAL</h2>
                </div>

                <div className="mb-4">
                    <h2 className="text-center font-bold">PRO-FORMA INVOICE</h2>
                </div>
                <div className="border border-black">
                    <div className="flex">
                        <div className="flex flex-col flex-1">
                            <div className="pb-3 border-b border-black">
                                <h3 className="underline">CONSIGNEE</h3>
                                <div className="whitespace-pre-wrap break-words">{invoice.consignee}</div>
                            </div>
                            <div className="pb-3 border-b border-black">
                                <h3 className="underline">NOTIFY PARTY</h3>
                                <div className="whitespace-pre-wrap break-words">{invoice.notifyParty}</div>
                            </div>
                            <div className="pb-3">
                                <h3 className="underline">SHIPPER & BENEFICIARY</h3>
                                <div className="whitespace-pre-wrap break-words">{invoice.shipper}</div>
                            </div>
                        </div>
                        <div className="border-l border-black flex-1">
                            <div>
                                <h3>PRO-FORMA INVOICE : {invoice.id}</h3>
                            </div>
                            <div>
                                <h3>DATE : {invoice.date}</h3>
                            </div>
                            <div>
                                <h3>PAYMENT TERMS : {invoice.payment_term}</h3>
                            </div>
                            <div>
                                <h3>PAP PROSPERITY CO LTD</h3>
                            </div>
                            <div>
                                <h3>ACCOUNT NUMBER : {invoice.account_number}</h3>
                            </div>
                            <div>
                                <h3>CURRENT ACCOUNT</h3>
                            </div>
                            <div>
                                <h3>SWIFT CODE : {invoice.swift_code}</h3>
                            </div>
                            <div>
                                <div className="whitespace-pre-wrap break-words">{invoice.bank}</div>
                            </div>
                        </div>
                    </div>
                </div>
                <table className="w-full border-l border-r border-b border-black border-collapse text-[10px] table-fixed">
                    <colgroup>
                        <col style={{ width: '50%' }} />
                        <col style={{ width: '16%' }} />
                        <col style={{ width: '12%' }} />
                        <col style={{ width: '22%' }} />
                    </colgroup>

                    <thead>
                        <tr>
                            <th className="border-b border-r border-black text-center">
                                DESCRIPTION OF GOODS
                            </th>
                            <th className="border-b border-r border-black text-center">
                                UNIT PRICE
                            </th>
                            <th className="border-b border-r border-black text-center">
                                Q'TY <br />(UNITS)
                            </th>
                            <th className="border-b border-r border-black text-center">
                                C.I.F COLOMBO, SRILANKA <br />AMOUNT IN USD
                            </th>
                        </tr>
                    </thead>

                    <tbody>
                        {/* Row: Item / Description label */}
                        <tr>
                            <td className="p-1 font-semibold">
                                <span className="mr-2">ITEM</span>
                                <span>DESCRIPTION</span>
                            </td>
                            <td className="border-l border-black"></td>
                            <td className="border-l border-black"></td>
                            <td className="border-l border-black"></td>
                        </tr>

                        {/* Row: Actual data */}
                        {invoice.pi_items.map((item, index) => (
                            <Fragment key={index}>
                                <tr>
                                    <td className="p-1 align-top">
                                        <div className="grid grid-cols-[24px_1fr] gap-1">
                                            <div className="text-center">{1 + index * 6}</div>

                                            <div>
                                                <div className="whitespace-pre-wrap break-words">{item.description}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="border-l border-black text-center p-1">
                                        {item.unit_price?.toLocaleString()}
                                    </td>
                                    <td className="border-l border-black p-1 text-center">
                                        {item.unit}
                                    </td>
                                    <td className="border-l border-black p-1 text-center">
                                        {item.amount_in_usd?.toLocaleString()}
                                    </td>
                                </tr>
                                <tr>
                                    <td className="p-1 align-top">
                                        <div className="grid grid-cols-[24px_1fr] gap-1">
                                            <div className="text-center">{2 + index * 6}</div>

                                            <div>
                                                <span>YEAR OF MANUFACTURE : </span><span>{item.year_of_manufacture}</span>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="border-l border-black text-center p-1">
                                    </td>
                                    <td className="border-l border-black p-1 text-center">
                                    </td>
                                    <td className="border-l border-black p-1 text-center">
                                    </td>
                                </tr>
                                <tr>
                                    <td className="p-1 align-top">
                                        <div className="grid grid-cols-[24px_1fr] gap-1">
                                            <div className="text-center">{3 + index * 6}</div>

                                            <div>
                                                <span>CHASSIS : </span><span>{item.chassis}</span>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="border-l border-black text-center p-1">

                                    </td>
                                    <td className="border-l border-black p-1 text-center">

                                    </td>
                                    <td className="border-l border-black p-1 text-center">

                                    </td>
                                </tr>
                                <tr>
                                    <td className="p-1 align-top">
                                        <div className="grid grid-cols-[24px_1fr] gap-1">
                                            <div className="text-center">{4 + index * 6}</div>

                                            <div>
                                                <p>FREIGHT</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="border-l border-black text-center p-1">
                                        {item.freight_unit_price?.toLocaleString()}
                                    </td>
                                    <td className="border-l border-black p-1 text-center">
                                        {item.freight_unit}
                                    </td>
                                    <td className="border-l border-black p-1 text-center">
                                        {item.freight_amount?.toLocaleString()}
                                    </td>
                                </tr>
                                <tr>
                                    <td className="p-1 align-top">
                                        <div className="grid grid-cols-[24px_1fr] gap-1">
                                            <div className="text-center">{5 + index * 6}</div>

                                            <div>
                                                <p>INSURANCE</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="border-l border-black text-center p-1">
                                        {item.insurance_unit_price?.toLocaleString()}
                                    </td>
                                    <td className="border-l border-black p-1 text-center">
                                        {item.insurance_unit}
                                    </td>
                                    <td className="border-l border-black p-1 text-center">
                                        {item.insurance_amount?.toLocaleString()}
                                    </td>
                                </tr>
                                <tr>
                                    <td className="p-1 align-top">
                                        <div className="grid grid-cols-[24px_1fr] gap-1">
                                            <div className="text-center">{6 + index * 6}</div>

                                            <div>
                                                <p>H.S. CODE {item.hs_code}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="border-l border-black text-center p-1">
                                    </td>
                                    <td className="border-l border-black p-1 text-center">
                                    </td>
                                    <td className="border-l border-black p-1 text-center">
                                    </td>
                                </tr>
                            </Fragment>
                        ))}
                        <tr>
                            <td className="p-1 align-top">
                                <div className="grid grid-cols-[24px_1fr] gap-1">
                                    <div className="text-center"></div>

                                    <div className="mt-60">
                                        <p className="underline">TERM & CONDITION</p>
                                        <div className="whitespace-pre-wrap break-words">{invoice.term_condition}</div>
                                    </div>
                                </div>
                            </td>
                            <td className="border-l border-black p-1 text-center">
                            </td>
                            <td className="border-l border-black p-1 text-center">
                            </td>
                            <td className="border-l border-black p-1 text-center">
                            </td>
                        </tr>
                        <tr className="text-center">
                            <td
                                colSpan={2}
                                className="border-t border-r border-black text-left p-2"
                            >
                                <p className="text-center">(TOTAL USD TWENTY THOUSAND ONLY)</p>
                            </td>

                            <td className="border-t border-r border-black p-0">
                                <div className="flex flex-col">
                                    <div className="border-b border-black h-8 flex items-center justify-center">
                                        VAT 0%
                                    </div>
                                    <div className="h-10 flex items-center justify-center text-center leading-tight">
                                        TOTAL C.I.F.<br />
                                        COLOMBO, SRILANKA
                                    </div>
                                </div>
                            </td>

                            <td className="border-t border-black p-0">
                                <div className="flex flex-col">
                                    <div className="border-b border-black h-8 flex items-center justify-center">
                                        0.00
                                    </div>
                                    <div className="h-10 flex items-center justify-center">
                                        {invoice.totalPrice?.toLocaleString()}
                                    </div>
                                </div>
                            </td>
                        </tr>
                    </tbody>
                </table>
                <div className="flex border-l border-b border-r border-black ">
                    <div className="border-r border-black w-[34%] p-1">
                        <p>POR OF LOADING : {invoice.port_of_loading}</p>
                        <p>PORT OF DISCHARGE : {invoice.port_of_discharge}</p>
                    </div>
                    <div className="text-center border-r border-black w-[32%] p-1">
                        <p>ON BEHALF OF</p>
                        <p>PAP PROSPERITY CO.,LTD.</p>
                        <br />
                        <br />
                        <hr />
                        <p>JANTHANEE RATTANABUNJERD <br />OVERSEA SALES</p>
                    </div>
                    <div className="text-center border-black w-[32%] p-1">
                        <p>ON BEHALF OF CUSTOMER</p>
                        <br />
                        <br />
                        <br />
                        <hr />
                        <p>DOOKDIK CUSTOMER</p>
                    </div>
                </div>

            </CardContent>
        </Card>
    );
}