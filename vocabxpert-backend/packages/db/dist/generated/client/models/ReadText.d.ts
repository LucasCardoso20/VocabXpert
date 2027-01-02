import type * as runtime from "@prisma/client/runtime/client";
import type * as Prisma from "../internal/prismaNamespace.js";
/**
 * Model ReadText
 *
 */
export type ReadTextModel = runtime.Types.Result.DefaultSelection<Prisma.$ReadTextPayload>;
export type AggregateReadText = {
    _count: ReadTextCountAggregateOutputType | null;
    _avg: ReadTextAvgAggregateOutputType | null;
    _sum: ReadTextSumAggregateOutputType | null;
    _min: ReadTextMinAggregateOutputType | null;
    _max: ReadTextMaxAggregateOutputType | null;
};
export type ReadTextAvgAggregateOutputType = {
    score: number | null;
    total: number | null;
};
export type ReadTextSumAggregateOutputType = {
    score: number | null;
    total: number | null;
};
export type ReadTextMinAggregateOutputType = {
    userId: string | null;
    readingId: string | null;
    score: number | null;
    total: number | null;
    createdAt: Date | null;
    updatedAt: Date | null;
};
export type ReadTextMaxAggregateOutputType = {
    userId: string | null;
    readingId: string | null;
    score: number | null;
    total: number | null;
    createdAt: Date | null;
    updatedAt: Date | null;
};
export type ReadTextCountAggregateOutputType = {
    userId: number;
    readingId: number;
    score: number;
    total: number;
    createdAt: number;
    updatedAt: number;
    _all: number;
};
export type ReadTextAvgAggregateInputType = {
    score?: true;
    total?: true;
};
export type ReadTextSumAggregateInputType = {
    score?: true;
    total?: true;
};
export type ReadTextMinAggregateInputType = {
    userId?: true;
    readingId?: true;
    score?: true;
    total?: true;
    createdAt?: true;
    updatedAt?: true;
};
export type ReadTextMaxAggregateInputType = {
    userId?: true;
    readingId?: true;
    score?: true;
    total?: true;
    createdAt?: true;
    updatedAt?: true;
};
export type ReadTextCountAggregateInputType = {
    userId?: true;
    readingId?: true;
    score?: true;
    total?: true;
    createdAt?: true;
    updatedAt?: true;
    _all?: true;
};
export type ReadTextAggregateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Filter which ReadText to aggregate.
     */
    where?: Prisma.ReadTextWhereInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     *
     * Determine the order of ReadTexts to fetch.
     */
    orderBy?: Prisma.ReadTextOrderByWithRelationInput | Prisma.ReadTextOrderByWithRelationInput[];
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     *
     * Sets the start position
     */
    cursor?: Prisma.ReadTextWhereUniqueInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Take `±n` ReadTexts from the position of the cursor.
     */
    take?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Skip the first `n` ReadTexts.
     */
    skip?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     *
     * Count returned ReadTexts
    **/
    _count?: true | ReadTextCountAggregateInputType;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     *
     * Select which fields to average
    **/
    _avg?: ReadTextAvgAggregateInputType;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     *
     * Select which fields to sum
    **/
    _sum?: ReadTextSumAggregateInputType;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     *
     * Select which fields to find the minimum value
    **/
    _min?: ReadTextMinAggregateInputType;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     *
     * Select which fields to find the maximum value
    **/
    _max?: ReadTextMaxAggregateInputType;
};
export type GetReadTextAggregateType<T extends ReadTextAggregateArgs> = {
    [P in keyof T & keyof AggregateReadText]: P extends '_count' | 'count' ? T[P] extends true ? number : Prisma.GetScalarType<T[P], AggregateReadText[P]> : Prisma.GetScalarType<T[P], AggregateReadText[P]>;
};
export type ReadTextGroupByArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.ReadTextWhereInput;
    orderBy?: Prisma.ReadTextOrderByWithAggregationInput | Prisma.ReadTextOrderByWithAggregationInput[];
    by: Prisma.ReadTextScalarFieldEnum[] | Prisma.ReadTextScalarFieldEnum;
    having?: Prisma.ReadTextScalarWhereWithAggregatesInput;
    take?: number;
    skip?: number;
    _count?: ReadTextCountAggregateInputType | true;
    _avg?: ReadTextAvgAggregateInputType;
    _sum?: ReadTextSumAggregateInputType;
    _min?: ReadTextMinAggregateInputType;
    _max?: ReadTextMaxAggregateInputType;
};
export type ReadTextGroupByOutputType = {
    userId: string;
    readingId: string;
    score: number;
    total: number;
    createdAt: Date;
    updatedAt: Date;
    _count: ReadTextCountAggregateOutputType | null;
    _avg: ReadTextAvgAggregateOutputType | null;
    _sum: ReadTextSumAggregateOutputType | null;
    _min: ReadTextMinAggregateOutputType | null;
    _max: ReadTextMaxAggregateOutputType | null;
};
export type GetReadTextGroupByPayload<T extends ReadTextGroupByArgs> = Prisma.PrismaPromise<Array<Prisma.PickEnumerable<ReadTextGroupByOutputType, T['by']> & {
    [P in ((keyof T) & (keyof ReadTextGroupByOutputType))]: P extends '_count' ? T[P] extends boolean ? number : Prisma.GetScalarType<T[P], ReadTextGroupByOutputType[P]> : Prisma.GetScalarType<T[P], ReadTextGroupByOutputType[P]>;
}>>;
export type ReadTextWhereInput = {
    AND?: Prisma.ReadTextWhereInput | Prisma.ReadTextWhereInput[];
    OR?: Prisma.ReadTextWhereInput[];
    NOT?: Prisma.ReadTextWhereInput | Prisma.ReadTextWhereInput[];
    userId?: Prisma.StringFilter<"ReadText"> | string;
    readingId?: Prisma.StringFilter<"ReadText"> | string;
    score?: Prisma.IntFilter<"ReadText"> | number;
    total?: Prisma.IntFilter<"ReadText"> | number;
    createdAt?: Prisma.DateTimeFilter<"ReadText"> | Date | string;
    updatedAt?: Prisma.DateTimeFilter<"ReadText"> | Date | string;
    user?: Prisma.XOR<Prisma.UserScalarRelationFilter, Prisma.UserWhereInput>;
};
export type ReadTextOrderByWithRelationInput = {
    userId?: Prisma.SortOrder;
    readingId?: Prisma.SortOrder;
    score?: Prisma.SortOrder;
    total?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    updatedAt?: Prisma.SortOrder;
    user?: Prisma.UserOrderByWithRelationInput;
};
export type ReadTextWhereUniqueInput = Prisma.AtLeast<{
    userId_readingId?: Prisma.ReadTextUserIdReadingIdCompoundUniqueInput;
    AND?: Prisma.ReadTextWhereInput | Prisma.ReadTextWhereInput[];
    OR?: Prisma.ReadTextWhereInput[];
    NOT?: Prisma.ReadTextWhereInput | Prisma.ReadTextWhereInput[];
    userId?: Prisma.StringFilter<"ReadText"> | string;
    readingId?: Prisma.StringFilter<"ReadText"> | string;
    score?: Prisma.IntFilter<"ReadText"> | number;
    total?: Prisma.IntFilter<"ReadText"> | number;
    createdAt?: Prisma.DateTimeFilter<"ReadText"> | Date | string;
    updatedAt?: Prisma.DateTimeFilter<"ReadText"> | Date | string;
    user?: Prisma.XOR<Prisma.UserScalarRelationFilter, Prisma.UserWhereInput>;
}, "userId_readingId">;
export type ReadTextOrderByWithAggregationInput = {
    userId?: Prisma.SortOrder;
    readingId?: Prisma.SortOrder;
    score?: Prisma.SortOrder;
    total?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    updatedAt?: Prisma.SortOrder;
    _count?: Prisma.ReadTextCountOrderByAggregateInput;
    _avg?: Prisma.ReadTextAvgOrderByAggregateInput;
    _max?: Prisma.ReadTextMaxOrderByAggregateInput;
    _min?: Prisma.ReadTextMinOrderByAggregateInput;
    _sum?: Prisma.ReadTextSumOrderByAggregateInput;
};
export type ReadTextScalarWhereWithAggregatesInput = {
    AND?: Prisma.ReadTextScalarWhereWithAggregatesInput | Prisma.ReadTextScalarWhereWithAggregatesInput[];
    OR?: Prisma.ReadTextScalarWhereWithAggregatesInput[];
    NOT?: Prisma.ReadTextScalarWhereWithAggregatesInput | Prisma.ReadTextScalarWhereWithAggregatesInput[];
    userId?: Prisma.StringWithAggregatesFilter<"ReadText"> | string;
    readingId?: Prisma.StringWithAggregatesFilter<"ReadText"> | string;
    score?: Prisma.IntWithAggregatesFilter<"ReadText"> | number;
    total?: Prisma.IntWithAggregatesFilter<"ReadText"> | number;
    createdAt?: Prisma.DateTimeWithAggregatesFilter<"ReadText"> | Date | string;
    updatedAt?: Prisma.DateTimeWithAggregatesFilter<"ReadText"> | Date | string;
};
export type ReadTextCreateInput = {
    readingId: string;
    score: number;
    total: number;
    createdAt?: Date | string;
    updatedAt?: Date | string;
    user: Prisma.UserCreateNestedOneWithoutReadTextsInput;
};
export type ReadTextUncheckedCreateInput = {
    userId: string;
    readingId: string;
    score: number;
    total: number;
    createdAt?: Date | string;
    updatedAt?: Date | string;
};
export type ReadTextUpdateInput = {
    readingId?: Prisma.StringFieldUpdateOperationsInput | string;
    score?: Prisma.IntFieldUpdateOperationsInput | number;
    total?: Prisma.IntFieldUpdateOperationsInput | number;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    user?: Prisma.UserUpdateOneRequiredWithoutReadTextsNestedInput;
};
export type ReadTextUncheckedUpdateInput = {
    userId?: Prisma.StringFieldUpdateOperationsInput | string;
    readingId?: Prisma.StringFieldUpdateOperationsInput | string;
    score?: Prisma.IntFieldUpdateOperationsInput | number;
    total?: Prisma.IntFieldUpdateOperationsInput | number;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type ReadTextCreateManyInput = {
    userId: string;
    readingId: string;
    score: number;
    total: number;
    createdAt?: Date | string;
    updatedAt?: Date | string;
};
export type ReadTextUpdateManyMutationInput = {
    readingId?: Prisma.StringFieldUpdateOperationsInput | string;
    score?: Prisma.IntFieldUpdateOperationsInput | number;
    total?: Prisma.IntFieldUpdateOperationsInput | number;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type ReadTextUncheckedUpdateManyInput = {
    userId?: Prisma.StringFieldUpdateOperationsInput | string;
    readingId?: Prisma.StringFieldUpdateOperationsInput | string;
    score?: Prisma.IntFieldUpdateOperationsInput | number;
    total?: Prisma.IntFieldUpdateOperationsInput | number;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type ReadTextListRelationFilter = {
    every?: Prisma.ReadTextWhereInput;
    some?: Prisma.ReadTextWhereInput;
    none?: Prisma.ReadTextWhereInput;
};
export type ReadTextOrderByRelationAggregateInput = {
    _count?: Prisma.SortOrder;
};
export type ReadTextUserIdReadingIdCompoundUniqueInput = {
    userId: string;
    readingId: string;
};
export type ReadTextCountOrderByAggregateInput = {
    userId?: Prisma.SortOrder;
    readingId?: Prisma.SortOrder;
    score?: Prisma.SortOrder;
    total?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    updatedAt?: Prisma.SortOrder;
};
export type ReadTextAvgOrderByAggregateInput = {
    score?: Prisma.SortOrder;
    total?: Prisma.SortOrder;
};
export type ReadTextMaxOrderByAggregateInput = {
    userId?: Prisma.SortOrder;
    readingId?: Prisma.SortOrder;
    score?: Prisma.SortOrder;
    total?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    updatedAt?: Prisma.SortOrder;
};
export type ReadTextMinOrderByAggregateInput = {
    userId?: Prisma.SortOrder;
    readingId?: Prisma.SortOrder;
    score?: Prisma.SortOrder;
    total?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    updatedAt?: Prisma.SortOrder;
};
export type ReadTextSumOrderByAggregateInput = {
    score?: Prisma.SortOrder;
    total?: Prisma.SortOrder;
};
export type ReadTextCreateNestedManyWithoutUserInput = {
    create?: Prisma.XOR<Prisma.ReadTextCreateWithoutUserInput, Prisma.ReadTextUncheckedCreateWithoutUserInput> | Prisma.ReadTextCreateWithoutUserInput[] | Prisma.ReadTextUncheckedCreateWithoutUserInput[];
    connectOrCreate?: Prisma.ReadTextCreateOrConnectWithoutUserInput | Prisma.ReadTextCreateOrConnectWithoutUserInput[];
    createMany?: Prisma.ReadTextCreateManyUserInputEnvelope;
    connect?: Prisma.ReadTextWhereUniqueInput | Prisma.ReadTextWhereUniqueInput[];
};
export type ReadTextUncheckedCreateNestedManyWithoutUserInput = {
    create?: Prisma.XOR<Prisma.ReadTextCreateWithoutUserInput, Prisma.ReadTextUncheckedCreateWithoutUserInput> | Prisma.ReadTextCreateWithoutUserInput[] | Prisma.ReadTextUncheckedCreateWithoutUserInput[];
    connectOrCreate?: Prisma.ReadTextCreateOrConnectWithoutUserInput | Prisma.ReadTextCreateOrConnectWithoutUserInput[];
    createMany?: Prisma.ReadTextCreateManyUserInputEnvelope;
    connect?: Prisma.ReadTextWhereUniqueInput | Prisma.ReadTextWhereUniqueInput[];
};
export type ReadTextUpdateManyWithoutUserNestedInput = {
    create?: Prisma.XOR<Prisma.ReadTextCreateWithoutUserInput, Prisma.ReadTextUncheckedCreateWithoutUserInput> | Prisma.ReadTextCreateWithoutUserInput[] | Prisma.ReadTextUncheckedCreateWithoutUserInput[];
    connectOrCreate?: Prisma.ReadTextCreateOrConnectWithoutUserInput | Prisma.ReadTextCreateOrConnectWithoutUserInput[];
    upsert?: Prisma.ReadTextUpsertWithWhereUniqueWithoutUserInput | Prisma.ReadTextUpsertWithWhereUniqueWithoutUserInput[];
    createMany?: Prisma.ReadTextCreateManyUserInputEnvelope;
    set?: Prisma.ReadTextWhereUniqueInput | Prisma.ReadTextWhereUniqueInput[];
    disconnect?: Prisma.ReadTextWhereUniqueInput | Prisma.ReadTextWhereUniqueInput[];
    delete?: Prisma.ReadTextWhereUniqueInput | Prisma.ReadTextWhereUniqueInput[];
    connect?: Prisma.ReadTextWhereUniqueInput | Prisma.ReadTextWhereUniqueInput[];
    update?: Prisma.ReadTextUpdateWithWhereUniqueWithoutUserInput | Prisma.ReadTextUpdateWithWhereUniqueWithoutUserInput[];
    updateMany?: Prisma.ReadTextUpdateManyWithWhereWithoutUserInput | Prisma.ReadTextUpdateManyWithWhereWithoutUserInput[];
    deleteMany?: Prisma.ReadTextScalarWhereInput | Prisma.ReadTextScalarWhereInput[];
};
export type ReadTextUncheckedUpdateManyWithoutUserNestedInput = {
    create?: Prisma.XOR<Prisma.ReadTextCreateWithoutUserInput, Prisma.ReadTextUncheckedCreateWithoutUserInput> | Prisma.ReadTextCreateWithoutUserInput[] | Prisma.ReadTextUncheckedCreateWithoutUserInput[];
    connectOrCreate?: Prisma.ReadTextCreateOrConnectWithoutUserInput | Prisma.ReadTextCreateOrConnectWithoutUserInput[];
    upsert?: Prisma.ReadTextUpsertWithWhereUniqueWithoutUserInput | Prisma.ReadTextUpsertWithWhereUniqueWithoutUserInput[];
    createMany?: Prisma.ReadTextCreateManyUserInputEnvelope;
    set?: Prisma.ReadTextWhereUniqueInput | Prisma.ReadTextWhereUniqueInput[];
    disconnect?: Prisma.ReadTextWhereUniqueInput | Prisma.ReadTextWhereUniqueInput[];
    delete?: Prisma.ReadTextWhereUniqueInput | Prisma.ReadTextWhereUniqueInput[];
    connect?: Prisma.ReadTextWhereUniqueInput | Prisma.ReadTextWhereUniqueInput[];
    update?: Prisma.ReadTextUpdateWithWhereUniqueWithoutUserInput | Prisma.ReadTextUpdateWithWhereUniqueWithoutUserInput[];
    updateMany?: Prisma.ReadTextUpdateManyWithWhereWithoutUserInput | Prisma.ReadTextUpdateManyWithWhereWithoutUserInput[];
    deleteMany?: Prisma.ReadTextScalarWhereInput | Prisma.ReadTextScalarWhereInput[];
};
export type ReadTextCreateWithoutUserInput = {
    readingId: string;
    score: number;
    total: number;
    createdAt?: Date | string;
    updatedAt?: Date | string;
};
export type ReadTextUncheckedCreateWithoutUserInput = {
    readingId: string;
    score: number;
    total: number;
    createdAt?: Date | string;
    updatedAt?: Date | string;
};
export type ReadTextCreateOrConnectWithoutUserInput = {
    where: Prisma.ReadTextWhereUniqueInput;
    create: Prisma.XOR<Prisma.ReadTextCreateWithoutUserInput, Prisma.ReadTextUncheckedCreateWithoutUserInput>;
};
export type ReadTextCreateManyUserInputEnvelope = {
    data: Prisma.ReadTextCreateManyUserInput | Prisma.ReadTextCreateManyUserInput[];
    skipDuplicates?: boolean;
};
export type ReadTextUpsertWithWhereUniqueWithoutUserInput = {
    where: Prisma.ReadTextWhereUniqueInput;
    update: Prisma.XOR<Prisma.ReadTextUpdateWithoutUserInput, Prisma.ReadTextUncheckedUpdateWithoutUserInput>;
    create: Prisma.XOR<Prisma.ReadTextCreateWithoutUserInput, Prisma.ReadTextUncheckedCreateWithoutUserInput>;
};
export type ReadTextUpdateWithWhereUniqueWithoutUserInput = {
    where: Prisma.ReadTextWhereUniqueInput;
    data: Prisma.XOR<Prisma.ReadTextUpdateWithoutUserInput, Prisma.ReadTextUncheckedUpdateWithoutUserInput>;
};
export type ReadTextUpdateManyWithWhereWithoutUserInput = {
    where: Prisma.ReadTextScalarWhereInput;
    data: Prisma.XOR<Prisma.ReadTextUpdateManyMutationInput, Prisma.ReadTextUncheckedUpdateManyWithoutUserInput>;
};
export type ReadTextScalarWhereInput = {
    AND?: Prisma.ReadTextScalarWhereInput | Prisma.ReadTextScalarWhereInput[];
    OR?: Prisma.ReadTextScalarWhereInput[];
    NOT?: Prisma.ReadTextScalarWhereInput | Prisma.ReadTextScalarWhereInput[];
    userId?: Prisma.StringFilter<"ReadText"> | string;
    readingId?: Prisma.StringFilter<"ReadText"> | string;
    score?: Prisma.IntFilter<"ReadText"> | number;
    total?: Prisma.IntFilter<"ReadText"> | number;
    createdAt?: Prisma.DateTimeFilter<"ReadText"> | Date | string;
    updatedAt?: Prisma.DateTimeFilter<"ReadText"> | Date | string;
};
export type ReadTextCreateManyUserInput = {
    readingId: string;
    score: number;
    total: number;
    createdAt?: Date | string;
    updatedAt?: Date | string;
};
export type ReadTextUpdateWithoutUserInput = {
    readingId?: Prisma.StringFieldUpdateOperationsInput | string;
    score?: Prisma.IntFieldUpdateOperationsInput | number;
    total?: Prisma.IntFieldUpdateOperationsInput | number;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type ReadTextUncheckedUpdateWithoutUserInput = {
    readingId?: Prisma.StringFieldUpdateOperationsInput | string;
    score?: Prisma.IntFieldUpdateOperationsInput | number;
    total?: Prisma.IntFieldUpdateOperationsInput | number;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type ReadTextUncheckedUpdateManyWithoutUserInput = {
    readingId?: Prisma.StringFieldUpdateOperationsInput | string;
    score?: Prisma.IntFieldUpdateOperationsInput | number;
    total?: Prisma.IntFieldUpdateOperationsInput | number;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
    updatedAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type ReadTextSelect<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    userId?: boolean;
    readingId?: boolean;
    score?: boolean;
    total?: boolean;
    createdAt?: boolean;
    updatedAt?: boolean;
    user?: boolean | Prisma.UserDefaultArgs<ExtArgs>;
}, ExtArgs["result"]["readText"]>;
export type ReadTextSelectCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    userId?: boolean;
    readingId?: boolean;
    score?: boolean;
    total?: boolean;
    createdAt?: boolean;
    updatedAt?: boolean;
    user?: boolean | Prisma.UserDefaultArgs<ExtArgs>;
}, ExtArgs["result"]["readText"]>;
export type ReadTextSelectUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    userId?: boolean;
    readingId?: boolean;
    score?: boolean;
    total?: boolean;
    createdAt?: boolean;
    updatedAt?: boolean;
    user?: boolean | Prisma.UserDefaultArgs<ExtArgs>;
}, ExtArgs["result"]["readText"]>;
export type ReadTextSelectScalar = {
    userId?: boolean;
    readingId?: boolean;
    score?: boolean;
    total?: boolean;
    createdAt?: boolean;
    updatedAt?: boolean;
};
export type ReadTextOmit<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetOmit<"userId" | "readingId" | "score" | "total" | "createdAt" | "updatedAt", ExtArgs["result"]["readText"]>;
export type ReadTextInclude<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    user?: boolean | Prisma.UserDefaultArgs<ExtArgs>;
};
export type ReadTextIncludeCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    user?: boolean | Prisma.UserDefaultArgs<ExtArgs>;
};
export type ReadTextIncludeUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    user?: boolean | Prisma.UserDefaultArgs<ExtArgs>;
};
export type $ReadTextPayload<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    name: "ReadText";
    objects: {
        user: Prisma.$UserPayload<ExtArgs>;
    };
    scalars: runtime.Types.Extensions.GetPayloadResult<{
        userId: string;
        readingId: string;
        score: number;
        total: number;
        createdAt: Date;
        updatedAt: Date;
    }, ExtArgs["result"]["readText"]>;
    composites: {};
};
export type ReadTextGetPayload<S extends boolean | null | undefined | ReadTextDefaultArgs> = runtime.Types.Result.GetResult<Prisma.$ReadTextPayload, S>;
export type ReadTextCountArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = Omit<ReadTextFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
    select?: ReadTextCountAggregateInputType | true;
};
export interface ReadTextDelegate<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: {
        types: Prisma.TypeMap<ExtArgs>['model']['ReadText'];
        meta: {
            name: 'ReadText';
        };
    };
    /**
     * Find zero or one ReadText that matches the filter.
     * @param {ReadTextFindUniqueArgs} args - Arguments to find a ReadText
     * @example
     * // Get one ReadText
     * const readText = await prisma.readText.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends ReadTextFindUniqueArgs>(args: Prisma.SelectSubset<T, ReadTextFindUniqueArgs<ExtArgs>>): Prisma.Prisma__ReadTextClient<runtime.Types.Result.GetResult<Prisma.$ReadTextPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    /**
     * Find one ReadText that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {ReadTextFindUniqueOrThrowArgs} args - Arguments to find a ReadText
     * @example
     * // Get one ReadText
     * const readText = await prisma.readText.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends ReadTextFindUniqueOrThrowArgs>(args: Prisma.SelectSubset<T, ReadTextFindUniqueOrThrowArgs<ExtArgs>>): Prisma.Prisma__ReadTextClient<runtime.Types.Result.GetResult<Prisma.$ReadTextPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    /**
     * Find the first ReadText that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ReadTextFindFirstArgs} args - Arguments to find a ReadText
     * @example
     * // Get one ReadText
     * const readText = await prisma.readText.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends ReadTextFindFirstArgs>(args?: Prisma.SelectSubset<T, ReadTextFindFirstArgs<ExtArgs>>): Prisma.Prisma__ReadTextClient<runtime.Types.Result.GetResult<Prisma.$ReadTextPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    /**
     * Find the first ReadText that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ReadTextFindFirstOrThrowArgs} args - Arguments to find a ReadText
     * @example
     * // Get one ReadText
     * const readText = await prisma.readText.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends ReadTextFindFirstOrThrowArgs>(args?: Prisma.SelectSubset<T, ReadTextFindFirstOrThrowArgs<ExtArgs>>): Prisma.Prisma__ReadTextClient<runtime.Types.Result.GetResult<Prisma.$ReadTextPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    /**
     * Find zero or more ReadTexts that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ReadTextFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all ReadTexts
     * const readTexts = await prisma.readText.findMany()
     *
     * // Get first 10 ReadTexts
     * const readTexts = await prisma.readText.findMany({ take: 10 })
     *
     * // Only select the `userId`
     * const readTextWithUserIdOnly = await prisma.readText.findMany({ select: { userId: true } })
     *
     */
    findMany<T extends ReadTextFindManyArgs>(args?: Prisma.SelectSubset<T, ReadTextFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$ReadTextPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>;
    /**
     * Create a ReadText.
     * @param {ReadTextCreateArgs} args - Arguments to create a ReadText.
     * @example
     * // Create one ReadText
     * const ReadText = await prisma.readText.create({
     *   data: {
     *     // ... data to create a ReadText
     *   }
     * })
     *
     */
    create<T extends ReadTextCreateArgs>(args: Prisma.SelectSubset<T, ReadTextCreateArgs<ExtArgs>>): Prisma.Prisma__ReadTextClient<runtime.Types.Result.GetResult<Prisma.$ReadTextPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    /**
     * Create many ReadTexts.
     * @param {ReadTextCreateManyArgs} args - Arguments to create many ReadTexts.
     * @example
     * // Create many ReadTexts
     * const readText = await prisma.readText.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *
     */
    createMany<T extends ReadTextCreateManyArgs>(args?: Prisma.SelectSubset<T, ReadTextCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    /**
     * Create many ReadTexts and returns the data saved in the database.
     * @param {ReadTextCreateManyAndReturnArgs} args - Arguments to create many ReadTexts.
     * @example
     * // Create many ReadTexts
     * const readText = await prisma.readText.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *
     * // Create many ReadTexts and only return the `userId`
     * const readTextWithUserIdOnly = await prisma.readText.createManyAndReturn({
     *   select: { userId: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     *
     */
    createManyAndReturn<T extends ReadTextCreateManyAndReturnArgs>(args?: Prisma.SelectSubset<T, ReadTextCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$ReadTextPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>;
    /**
     * Delete a ReadText.
     * @param {ReadTextDeleteArgs} args - Arguments to delete one ReadText.
     * @example
     * // Delete one ReadText
     * const ReadText = await prisma.readText.delete({
     *   where: {
     *     // ... filter to delete one ReadText
     *   }
     * })
     *
     */
    delete<T extends ReadTextDeleteArgs>(args: Prisma.SelectSubset<T, ReadTextDeleteArgs<ExtArgs>>): Prisma.Prisma__ReadTextClient<runtime.Types.Result.GetResult<Prisma.$ReadTextPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    /**
     * Update one ReadText.
     * @param {ReadTextUpdateArgs} args - Arguments to update one ReadText.
     * @example
     * // Update one ReadText
     * const readText = await prisma.readText.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     *
     */
    update<T extends ReadTextUpdateArgs>(args: Prisma.SelectSubset<T, ReadTextUpdateArgs<ExtArgs>>): Prisma.Prisma__ReadTextClient<runtime.Types.Result.GetResult<Prisma.$ReadTextPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    /**
     * Delete zero or more ReadTexts.
     * @param {ReadTextDeleteManyArgs} args - Arguments to filter ReadTexts to delete.
     * @example
     * // Delete a few ReadTexts
     * const { count } = await prisma.readText.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     *
     */
    deleteMany<T extends ReadTextDeleteManyArgs>(args?: Prisma.SelectSubset<T, ReadTextDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    /**
     * Update zero or more ReadTexts.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ReadTextUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many ReadTexts
     * const readText = await prisma.readText.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     *
     */
    updateMany<T extends ReadTextUpdateManyArgs>(args: Prisma.SelectSubset<T, ReadTextUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    /**
     * Update zero or more ReadTexts and returns the data updated in the database.
     * @param {ReadTextUpdateManyAndReturnArgs} args - Arguments to update many ReadTexts.
     * @example
     * // Update many ReadTexts
     * const readText = await prisma.readText.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *
     * // Update zero or more ReadTexts and only return the `userId`
     * const readTextWithUserIdOnly = await prisma.readText.updateManyAndReturn({
     *   select: { userId: true },
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     *
     */
    updateManyAndReturn<T extends ReadTextUpdateManyAndReturnArgs>(args: Prisma.SelectSubset<T, ReadTextUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$ReadTextPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>;
    /**
     * Create or update one ReadText.
     * @param {ReadTextUpsertArgs} args - Arguments to update or create a ReadText.
     * @example
     * // Update or create a ReadText
     * const readText = await prisma.readText.upsert({
     *   create: {
     *     // ... data to create a ReadText
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the ReadText we want to update
     *   }
     * })
     */
    upsert<T extends ReadTextUpsertArgs>(args: Prisma.SelectSubset<T, ReadTextUpsertArgs<ExtArgs>>): Prisma.Prisma__ReadTextClient<runtime.Types.Result.GetResult<Prisma.$ReadTextPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    /**
     * Count the number of ReadTexts.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ReadTextCountArgs} args - Arguments to filter ReadTexts to count.
     * @example
     * // Count the number of ReadTexts
     * const count = await prisma.readText.count({
     *   where: {
     *     // ... the filter for the ReadTexts we want to count
     *   }
     * })
    **/
    count<T extends ReadTextCountArgs>(args?: Prisma.Subset<T, ReadTextCountArgs>): Prisma.PrismaPromise<T extends runtime.Types.Utils.Record<'select', any> ? T['select'] extends true ? number : Prisma.GetScalarType<T['select'], ReadTextCountAggregateOutputType> : number>;
    /**
     * Allows you to perform aggregations operations on a ReadText.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ReadTextAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends ReadTextAggregateArgs>(args: Prisma.Subset<T, ReadTextAggregateArgs>): Prisma.PrismaPromise<GetReadTextAggregateType<T>>;
    /**
     * Group by ReadText.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ReadTextGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     *
    **/
    groupBy<T extends ReadTextGroupByArgs, HasSelectOrTake extends Prisma.Or<Prisma.Extends<'skip', Prisma.Keys<T>>, Prisma.Extends<'take', Prisma.Keys<T>>>, OrderByArg extends Prisma.True extends HasSelectOrTake ? {
        orderBy: ReadTextGroupByArgs['orderBy'];
    } : {
        orderBy?: ReadTextGroupByArgs['orderBy'];
    }, OrderFields extends Prisma.ExcludeUnderscoreKeys<Prisma.Keys<Prisma.MaybeTupleToUnion<T['orderBy']>>>, ByFields extends Prisma.MaybeTupleToUnion<T['by']>, ByValid extends Prisma.Has<ByFields, OrderFields>, HavingFields extends Prisma.GetHavingFields<T['having']>, HavingValid extends Prisma.Has<ByFields, HavingFields>, ByEmpty extends T['by'] extends never[] ? Prisma.True : Prisma.False, InputErrors extends ByEmpty extends Prisma.True ? `Error: "by" must not be empty.` : HavingValid extends Prisma.False ? {
        [P in HavingFields]: P extends ByFields ? never : P extends string ? `Error: Field "${P}" used in "having" needs to be provided in "by".` : [
            Error,
            'Field ',
            P,
            ` in "having" needs to be provided in "by"`
        ];
    }[HavingFields] : 'take' extends Prisma.Keys<T> ? 'orderBy' extends Prisma.Keys<T> ? ByValid extends Prisma.True ? {} : {
        [P in OrderFields]: P extends ByFields ? never : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
    }[OrderFields] : 'Error: If you provide "take", you also need to provide "orderBy"' : 'skip' extends Prisma.Keys<T> ? 'orderBy' extends Prisma.Keys<T> ? ByValid extends Prisma.True ? {} : {
        [P in OrderFields]: P extends ByFields ? never : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
    }[OrderFields] : 'Error: If you provide "skip", you also need to provide "orderBy"' : ByValid extends Prisma.True ? {} : {
        [P in OrderFields]: P extends ByFields ? never : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`;
    }[OrderFields]>(args: Prisma.SubsetIntersection<T, ReadTextGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetReadTextGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>;
    /**
     * Fields of the ReadText model
     */
    readonly fields: ReadTextFieldRefs;
}
/**
 * The delegate class that acts as a "Promise-like" for ReadText.
 * Why is this prefixed with `Prisma__`?
 * Because we want to prevent naming conflicts as mentioned in
 * https://github.com/prisma/prisma-client-js/issues/707
 */
export interface Prisma__ReadTextClient<T, Null = never, ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise";
    user<T extends Prisma.UserDefaultArgs<ExtArgs> = {}>(args?: Prisma.Subset<T, Prisma.UserDefaultArgs<ExtArgs>>): Prisma.Prisma__UserClient<runtime.Types.Result.GetResult<Prisma.$UserPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>;
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): runtime.Types.Utils.JsPromise<TResult1 | TResult2>;
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): runtime.Types.Utils.JsPromise<T | TResult>;
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): runtime.Types.Utils.JsPromise<T>;
}
/**
 * Fields of the ReadText model
 */
export interface ReadTextFieldRefs {
    readonly userId: Prisma.FieldRef<"ReadText", 'String'>;
    readonly readingId: Prisma.FieldRef<"ReadText", 'String'>;
    readonly score: Prisma.FieldRef<"ReadText", 'Int'>;
    readonly total: Prisma.FieldRef<"ReadText", 'Int'>;
    readonly createdAt: Prisma.FieldRef<"ReadText", 'DateTime'>;
    readonly updatedAt: Prisma.FieldRef<"ReadText", 'DateTime'>;
}
/**
 * ReadText findUnique
 */
export type ReadTextFindUniqueArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ReadText
     */
    select?: Prisma.ReadTextSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the ReadText
     */
    omit?: Prisma.ReadTextOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: Prisma.ReadTextInclude<ExtArgs> | null;
    /**
     * Filter, which ReadText to fetch.
     */
    where: Prisma.ReadTextWhereUniqueInput;
};
/**
 * ReadText findUniqueOrThrow
 */
export type ReadTextFindUniqueOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ReadText
     */
    select?: Prisma.ReadTextSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the ReadText
     */
    omit?: Prisma.ReadTextOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: Prisma.ReadTextInclude<ExtArgs> | null;
    /**
     * Filter, which ReadText to fetch.
     */
    where: Prisma.ReadTextWhereUniqueInput;
};
/**
 * ReadText findFirst
 */
export type ReadTextFindFirstArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ReadText
     */
    select?: Prisma.ReadTextSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the ReadText
     */
    omit?: Prisma.ReadTextOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: Prisma.ReadTextInclude<ExtArgs> | null;
    /**
     * Filter, which ReadText to fetch.
     */
    where?: Prisma.ReadTextWhereInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     *
     * Determine the order of ReadTexts to fetch.
     */
    orderBy?: Prisma.ReadTextOrderByWithRelationInput | Prisma.ReadTextOrderByWithRelationInput[];
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     *
     * Sets the position for searching for ReadTexts.
     */
    cursor?: Prisma.ReadTextWhereUniqueInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Take `±n` ReadTexts from the position of the cursor.
     */
    take?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Skip the first `n` ReadTexts.
     */
    skip?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     *
     * Filter by unique combinations of ReadTexts.
     */
    distinct?: Prisma.ReadTextScalarFieldEnum | Prisma.ReadTextScalarFieldEnum[];
};
/**
 * ReadText findFirstOrThrow
 */
export type ReadTextFindFirstOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ReadText
     */
    select?: Prisma.ReadTextSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the ReadText
     */
    omit?: Prisma.ReadTextOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: Prisma.ReadTextInclude<ExtArgs> | null;
    /**
     * Filter, which ReadText to fetch.
     */
    where?: Prisma.ReadTextWhereInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     *
     * Determine the order of ReadTexts to fetch.
     */
    orderBy?: Prisma.ReadTextOrderByWithRelationInput | Prisma.ReadTextOrderByWithRelationInput[];
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     *
     * Sets the position for searching for ReadTexts.
     */
    cursor?: Prisma.ReadTextWhereUniqueInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Take `±n` ReadTexts from the position of the cursor.
     */
    take?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Skip the first `n` ReadTexts.
     */
    skip?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     *
     * Filter by unique combinations of ReadTexts.
     */
    distinct?: Prisma.ReadTextScalarFieldEnum | Prisma.ReadTextScalarFieldEnum[];
};
/**
 * ReadText findMany
 */
export type ReadTextFindManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ReadText
     */
    select?: Prisma.ReadTextSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the ReadText
     */
    omit?: Prisma.ReadTextOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: Prisma.ReadTextInclude<ExtArgs> | null;
    /**
     * Filter, which ReadTexts to fetch.
     */
    where?: Prisma.ReadTextWhereInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     *
     * Determine the order of ReadTexts to fetch.
     */
    orderBy?: Prisma.ReadTextOrderByWithRelationInput | Prisma.ReadTextOrderByWithRelationInput[];
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     *
     * Sets the position for listing ReadTexts.
     */
    cursor?: Prisma.ReadTextWhereUniqueInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Take `±n` ReadTexts from the position of the cursor.
     */
    take?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Skip the first `n` ReadTexts.
     */
    skip?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     *
     * Filter by unique combinations of ReadTexts.
     */
    distinct?: Prisma.ReadTextScalarFieldEnum | Prisma.ReadTextScalarFieldEnum[];
};
/**
 * ReadText create
 */
export type ReadTextCreateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ReadText
     */
    select?: Prisma.ReadTextSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the ReadText
     */
    omit?: Prisma.ReadTextOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: Prisma.ReadTextInclude<ExtArgs> | null;
    /**
     * The data needed to create a ReadText.
     */
    data: Prisma.XOR<Prisma.ReadTextCreateInput, Prisma.ReadTextUncheckedCreateInput>;
};
/**
 * ReadText createMany
 */
export type ReadTextCreateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * The data used to create many ReadTexts.
     */
    data: Prisma.ReadTextCreateManyInput | Prisma.ReadTextCreateManyInput[];
    skipDuplicates?: boolean;
};
/**
 * ReadText createManyAndReturn
 */
export type ReadTextCreateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ReadText
     */
    select?: Prisma.ReadTextSelectCreateManyAndReturn<ExtArgs> | null;
    /**
     * Omit specific fields from the ReadText
     */
    omit?: Prisma.ReadTextOmit<ExtArgs> | null;
    /**
     * The data used to create many ReadTexts.
     */
    data: Prisma.ReadTextCreateManyInput | Prisma.ReadTextCreateManyInput[];
    skipDuplicates?: boolean;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: Prisma.ReadTextIncludeCreateManyAndReturn<ExtArgs> | null;
};
/**
 * ReadText update
 */
export type ReadTextUpdateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ReadText
     */
    select?: Prisma.ReadTextSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the ReadText
     */
    omit?: Prisma.ReadTextOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: Prisma.ReadTextInclude<ExtArgs> | null;
    /**
     * The data needed to update a ReadText.
     */
    data: Prisma.XOR<Prisma.ReadTextUpdateInput, Prisma.ReadTextUncheckedUpdateInput>;
    /**
     * Choose, which ReadText to update.
     */
    where: Prisma.ReadTextWhereUniqueInput;
};
/**
 * ReadText updateMany
 */
export type ReadTextUpdateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * The data used to update ReadTexts.
     */
    data: Prisma.XOR<Prisma.ReadTextUpdateManyMutationInput, Prisma.ReadTextUncheckedUpdateManyInput>;
    /**
     * Filter which ReadTexts to update
     */
    where?: Prisma.ReadTextWhereInput;
    /**
     * Limit how many ReadTexts to update.
     */
    limit?: number;
};
/**
 * ReadText updateManyAndReturn
 */
export type ReadTextUpdateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ReadText
     */
    select?: Prisma.ReadTextSelectUpdateManyAndReturn<ExtArgs> | null;
    /**
     * Omit specific fields from the ReadText
     */
    omit?: Prisma.ReadTextOmit<ExtArgs> | null;
    /**
     * The data used to update ReadTexts.
     */
    data: Prisma.XOR<Prisma.ReadTextUpdateManyMutationInput, Prisma.ReadTextUncheckedUpdateManyInput>;
    /**
     * Filter which ReadTexts to update
     */
    where?: Prisma.ReadTextWhereInput;
    /**
     * Limit how many ReadTexts to update.
     */
    limit?: number;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: Prisma.ReadTextIncludeUpdateManyAndReturn<ExtArgs> | null;
};
/**
 * ReadText upsert
 */
export type ReadTextUpsertArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ReadText
     */
    select?: Prisma.ReadTextSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the ReadText
     */
    omit?: Prisma.ReadTextOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: Prisma.ReadTextInclude<ExtArgs> | null;
    /**
     * The filter to search for the ReadText to update in case it exists.
     */
    where: Prisma.ReadTextWhereUniqueInput;
    /**
     * In case the ReadText found by the `where` argument doesn't exist, create a new ReadText with this data.
     */
    create: Prisma.XOR<Prisma.ReadTextCreateInput, Prisma.ReadTextUncheckedCreateInput>;
    /**
     * In case the ReadText was found with the provided `where` argument, update it with this data.
     */
    update: Prisma.XOR<Prisma.ReadTextUpdateInput, Prisma.ReadTextUncheckedUpdateInput>;
};
/**
 * ReadText delete
 */
export type ReadTextDeleteArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ReadText
     */
    select?: Prisma.ReadTextSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the ReadText
     */
    omit?: Prisma.ReadTextOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: Prisma.ReadTextInclude<ExtArgs> | null;
    /**
     * Filter which ReadText to delete.
     */
    where: Prisma.ReadTextWhereUniqueInput;
};
/**
 * ReadText deleteMany
 */
export type ReadTextDeleteManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Filter which ReadTexts to delete
     */
    where?: Prisma.ReadTextWhereInput;
    /**
     * Limit how many ReadTexts to delete.
     */
    limit?: number;
};
/**
 * ReadText without action
 */
export type ReadTextDefaultArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ReadText
     */
    select?: Prisma.ReadTextSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the ReadText
     */
    omit?: Prisma.ReadTextOmit<ExtArgs> | null;
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: Prisma.ReadTextInclude<ExtArgs> | null;
};
//# sourceMappingURL=ReadText.d.ts.map