import type * as runtime from "@prisma/client/runtime/client";
import type * as Prisma from "../internal/prismaNamespace.js";
/**
 * Model ReadingGlossary
 *
 */
export type ReadingGlossaryModel = runtime.Types.Result.DefaultSelection<Prisma.$ReadingGlossaryPayload>;
export type AggregateReadingGlossary = {
    _count: ReadingGlossaryCountAggregateOutputType | null;
    _min: ReadingGlossaryMinAggregateOutputType | null;
    _max: ReadingGlossaryMaxAggregateOutputType | null;
};
export type ReadingGlossaryMinAggregateOutputType = {
    readingId: string | null;
    nativeLanguage: string | null;
    createdAt: Date | null;
};
export type ReadingGlossaryMaxAggregateOutputType = {
    readingId: string | null;
    nativeLanguage: string | null;
    createdAt: Date | null;
};
export type ReadingGlossaryCountAggregateOutputType = {
    readingId: number;
    nativeLanguage: number;
    entries: number;
    createdAt: number;
    _all: number;
};
export type ReadingGlossaryMinAggregateInputType = {
    readingId?: true;
    nativeLanguage?: true;
    createdAt?: true;
};
export type ReadingGlossaryMaxAggregateInputType = {
    readingId?: true;
    nativeLanguage?: true;
    createdAt?: true;
};
export type ReadingGlossaryCountAggregateInputType = {
    readingId?: true;
    nativeLanguage?: true;
    entries?: true;
    createdAt?: true;
    _all?: true;
};
export type ReadingGlossaryAggregateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Filter which ReadingGlossary to aggregate.
     */
    where?: Prisma.ReadingGlossaryWhereInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     *
     * Determine the order of ReadingGlossaries to fetch.
     */
    orderBy?: Prisma.ReadingGlossaryOrderByWithRelationInput | Prisma.ReadingGlossaryOrderByWithRelationInput[];
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     *
     * Sets the start position
     */
    cursor?: Prisma.ReadingGlossaryWhereUniqueInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Take `±n` ReadingGlossaries from the position of the cursor.
     */
    take?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Skip the first `n` ReadingGlossaries.
     */
    skip?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     *
     * Count returned ReadingGlossaries
    **/
    _count?: true | ReadingGlossaryCountAggregateInputType;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     *
     * Select which fields to find the minimum value
    **/
    _min?: ReadingGlossaryMinAggregateInputType;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     *
     * Select which fields to find the maximum value
    **/
    _max?: ReadingGlossaryMaxAggregateInputType;
};
export type GetReadingGlossaryAggregateType<T extends ReadingGlossaryAggregateArgs> = {
    [P in keyof T & keyof AggregateReadingGlossary]: P extends '_count' | 'count' ? T[P] extends true ? number : Prisma.GetScalarType<T[P], AggregateReadingGlossary[P]> : Prisma.GetScalarType<T[P], AggregateReadingGlossary[P]>;
};
export type ReadingGlossaryGroupByArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.ReadingGlossaryWhereInput;
    orderBy?: Prisma.ReadingGlossaryOrderByWithAggregationInput | Prisma.ReadingGlossaryOrderByWithAggregationInput[];
    by: Prisma.ReadingGlossaryScalarFieldEnum[] | Prisma.ReadingGlossaryScalarFieldEnum;
    having?: Prisma.ReadingGlossaryScalarWhereWithAggregatesInput;
    take?: number;
    skip?: number;
    _count?: ReadingGlossaryCountAggregateInputType | true;
    _min?: ReadingGlossaryMinAggregateInputType;
    _max?: ReadingGlossaryMaxAggregateInputType;
};
export type ReadingGlossaryGroupByOutputType = {
    readingId: string;
    nativeLanguage: string;
    entries: runtime.JsonValue;
    createdAt: Date;
    _count: ReadingGlossaryCountAggregateOutputType | null;
    _min: ReadingGlossaryMinAggregateOutputType | null;
    _max: ReadingGlossaryMaxAggregateOutputType | null;
};
export type GetReadingGlossaryGroupByPayload<T extends ReadingGlossaryGroupByArgs> = Prisma.PrismaPromise<Array<Prisma.PickEnumerable<ReadingGlossaryGroupByOutputType, T['by']> & {
    [P in ((keyof T) & (keyof ReadingGlossaryGroupByOutputType))]: P extends '_count' ? T[P] extends boolean ? number : Prisma.GetScalarType<T[P], ReadingGlossaryGroupByOutputType[P]> : Prisma.GetScalarType<T[P], ReadingGlossaryGroupByOutputType[P]>;
}>>;
export type ReadingGlossaryWhereInput = {
    AND?: Prisma.ReadingGlossaryWhereInput | Prisma.ReadingGlossaryWhereInput[];
    OR?: Prisma.ReadingGlossaryWhereInput[];
    NOT?: Prisma.ReadingGlossaryWhereInput | Prisma.ReadingGlossaryWhereInput[];
    readingId?: Prisma.StringFilter<"ReadingGlossary"> | string;
    nativeLanguage?: Prisma.StringFilter<"ReadingGlossary"> | string;
    entries?: Prisma.JsonFilter<"ReadingGlossary">;
    createdAt?: Prisma.DateTimeFilter<"ReadingGlossary"> | Date | string;
};
export type ReadingGlossaryOrderByWithRelationInput = {
    readingId?: Prisma.SortOrder;
    nativeLanguage?: Prisma.SortOrder;
    entries?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
};
export type ReadingGlossaryWhereUniqueInput = Prisma.AtLeast<{
    readingId_nativeLanguage?: Prisma.ReadingGlossaryReadingIdNativeLanguageCompoundUniqueInput;
    AND?: Prisma.ReadingGlossaryWhereInput | Prisma.ReadingGlossaryWhereInput[];
    OR?: Prisma.ReadingGlossaryWhereInput[];
    NOT?: Prisma.ReadingGlossaryWhereInput | Prisma.ReadingGlossaryWhereInput[];
    readingId?: Prisma.StringFilter<"ReadingGlossary"> | string;
    nativeLanguage?: Prisma.StringFilter<"ReadingGlossary"> | string;
    entries?: Prisma.JsonFilter<"ReadingGlossary">;
    createdAt?: Prisma.DateTimeFilter<"ReadingGlossary"> | Date | string;
}, "readingId_nativeLanguage">;
export type ReadingGlossaryOrderByWithAggregationInput = {
    readingId?: Prisma.SortOrder;
    nativeLanguage?: Prisma.SortOrder;
    entries?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    _count?: Prisma.ReadingGlossaryCountOrderByAggregateInput;
    _max?: Prisma.ReadingGlossaryMaxOrderByAggregateInput;
    _min?: Prisma.ReadingGlossaryMinOrderByAggregateInput;
};
export type ReadingGlossaryScalarWhereWithAggregatesInput = {
    AND?: Prisma.ReadingGlossaryScalarWhereWithAggregatesInput | Prisma.ReadingGlossaryScalarWhereWithAggregatesInput[];
    OR?: Prisma.ReadingGlossaryScalarWhereWithAggregatesInput[];
    NOT?: Prisma.ReadingGlossaryScalarWhereWithAggregatesInput | Prisma.ReadingGlossaryScalarWhereWithAggregatesInput[];
    readingId?: Prisma.StringWithAggregatesFilter<"ReadingGlossary"> | string;
    nativeLanguage?: Prisma.StringWithAggregatesFilter<"ReadingGlossary"> | string;
    entries?: Prisma.JsonWithAggregatesFilter<"ReadingGlossary">;
    createdAt?: Prisma.DateTimeWithAggregatesFilter<"ReadingGlossary"> | Date | string;
};
export type ReadingGlossaryCreateInput = {
    readingId: string;
    nativeLanguage: string;
    entries: Prisma.JsonNullValueInput | runtime.InputJsonValue;
    createdAt?: Date | string;
};
export type ReadingGlossaryUncheckedCreateInput = {
    readingId: string;
    nativeLanguage: string;
    entries: Prisma.JsonNullValueInput | runtime.InputJsonValue;
    createdAt?: Date | string;
};
export type ReadingGlossaryUpdateInput = {
    readingId?: Prisma.StringFieldUpdateOperationsInput | string;
    nativeLanguage?: Prisma.StringFieldUpdateOperationsInput | string;
    entries?: Prisma.JsonNullValueInput | runtime.InputJsonValue;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type ReadingGlossaryUncheckedUpdateInput = {
    readingId?: Prisma.StringFieldUpdateOperationsInput | string;
    nativeLanguage?: Prisma.StringFieldUpdateOperationsInput | string;
    entries?: Prisma.JsonNullValueInput | runtime.InputJsonValue;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type ReadingGlossaryCreateManyInput = {
    readingId: string;
    nativeLanguage: string;
    entries: Prisma.JsonNullValueInput | runtime.InputJsonValue;
    createdAt?: Date | string;
};
export type ReadingGlossaryUpdateManyMutationInput = {
    readingId?: Prisma.StringFieldUpdateOperationsInput | string;
    nativeLanguage?: Prisma.StringFieldUpdateOperationsInput | string;
    entries?: Prisma.JsonNullValueInput | runtime.InputJsonValue;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type ReadingGlossaryUncheckedUpdateManyInput = {
    readingId?: Prisma.StringFieldUpdateOperationsInput | string;
    nativeLanguage?: Prisma.StringFieldUpdateOperationsInput | string;
    entries?: Prisma.JsonNullValueInput | runtime.InputJsonValue;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type ReadingGlossaryReadingIdNativeLanguageCompoundUniqueInput = {
    readingId: string;
    nativeLanguage: string;
};
export type ReadingGlossaryCountOrderByAggregateInput = {
    readingId?: Prisma.SortOrder;
    nativeLanguage?: Prisma.SortOrder;
    entries?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
};
export type ReadingGlossaryMaxOrderByAggregateInput = {
    readingId?: Prisma.SortOrder;
    nativeLanguage?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
};
export type ReadingGlossaryMinOrderByAggregateInput = {
    readingId?: Prisma.SortOrder;
    nativeLanguage?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
};
export type ReadingGlossarySelect<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    readingId?: boolean;
    nativeLanguage?: boolean;
    entries?: boolean;
    createdAt?: boolean;
}, ExtArgs["result"]["readingGlossary"]>;
export type ReadingGlossarySelectCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    readingId?: boolean;
    nativeLanguage?: boolean;
    entries?: boolean;
    createdAt?: boolean;
}, ExtArgs["result"]["readingGlossary"]>;
export type ReadingGlossarySelectUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    readingId?: boolean;
    nativeLanguage?: boolean;
    entries?: boolean;
    createdAt?: boolean;
}, ExtArgs["result"]["readingGlossary"]>;
export type ReadingGlossarySelectScalar = {
    readingId?: boolean;
    nativeLanguage?: boolean;
    entries?: boolean;
    createdAt?: boolean;
};
export type ReadingGlossaryOmit<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetOmit<"readingId" | "nativeLanguage" | "entries" | "createdAt", ExtArgs["result"]["readingGlossary"]>;
export type $ReadingGlossaryPayload<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    name: "ReadingGlossary";
    objects: {};
    scalars: runtime.Types.Extensions.GetPayloadResult<{
        readingId: string;
        nativeLanguage: string;
        entries: runtime.JsonValue;
        createdAt: Date;
    }, ExtArgs["result"]["readingGlossary"]>;
    composites: {};
};
export type ReadingGlossaryGetPayload<S extends boolean | null | undefined | ReadingGlossaryDefaultArgs> = runtime.Types.Result.GetResult<Prisma.$ReadingGlossaryPayload, S>;
export type ReadingGlossaryCountArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = Omit<ReadingGlossaryFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
    select?: ReadingGlossaryCountAggregateInputType | true;
};
export interface ReadingGlossaryDelegate<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: {
        types: Prisma.TypeMap<ExtArgs>['model']['ReadingGlossary'];
        meta: {
            name: 'ReadingGlossary';
        };
    };
    /**
     * Find zero or one ReadingGlossary that matches the filter.
     * @param {ReadingGlossaryFindUniqueArgs} args - Arguments to find a ReadingGlossary
     * @example
     * // Get one ReadingGlossary
     * const readingGlossary = await prisma.readingGlossary.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends ReadingGlossaryFindUniqueArgs>(args: Prisma.SelectSubset<T, ReadingGlossaryFindUniqueArgs<ExtArgs>>): Prisma.Prisma__ReadingGlossaryClient<runtime.Types.Result.GetResult<Prisma.$ReadingGlossaryPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    /**
     * Find one ReadingGlossary that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {ReadingGlossaryFindUniqueOrThrowArgs} args - Arguments to find a ReadingGlossary
     * @example
     * // Get one ReadingGlossary
     * const readingGlossary = await prisma.readingGlossary.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends ReadingGlossaryFindUniqueOrThrowArgs>(args: Prisma.SelectSubset<T, ReadingGlossaryFindUniqueOrThrowArgs<ExtArgs>>): Prisma.Prisma__ReadingGlossaryClient<runtime.Types.Result.GetResult<Prisma.$ReadingGlossaryPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    /**
     * Find the first ReadingGlossary that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ReadingGlossaryFindFirstArgs} args - Arguments to find a ReadingGlossary
     * @example
     * // Get one ReadingGlossary
     * const readingGlossary = await prisma.readingGlossary.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends ReadingGlossaryFindFirstArgs>(args?: Prisma.SelectSubset<T, ReadingGlossaryFindFirstArgs<ExtArgs>>): Prisma.Prisma__ReadingGlossaryClient<runtime.Types.Result.GetResult<Prisma.$ReadingGlossaryPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    /**
     * Find the first ReadingGlossary that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ReadingGlossaryFindFirstOrThrowArgs} args - Arguments to find a ReadingGlossary
     * @example
     * // Get one ReadingGlossary
     * const readingGlossary = await prisma.readingGlossary.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends ReadingGlossaryFindFirstOrThrowArgs>(args?: Prisma.SelectSubset<T, ReadingGlossaryFindFirstOrThrowArgs<ExtArgs>>): Prisma.Prisma__ReadingGlossaryClient<runtime.Types.Result.GetResult<Prisma.$ReadingGlossaryPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    /**
     * Find zero or more ReadingGlossaries that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ReadingGlossaryFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all ReadingGlossaries
     * const readingGlossaries = await prisma.readingGlossary.findMany()
     *
     * // Get first 10 ReadingGlossaries
     * const readingGlossaries = await prisma.readingGlossary.findMany({ take: 10 })
     *
     * // Only select the `readingId`
     * const readingGlossaryWithReadingIdOnly = await prisma.readingGlossary.findMany({ select: { readingId: true } })
     *
     */
    findMany<T extends ReadingGlossaryFindManyArgs>(args?: Prisma.SelectSubset<T, ReadingGlossaryFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$ReadingGlossaryPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>;
    /**
     * Create a ReadingGlossary.
     * @param {ReadingGlossaryCreateArgs} args - Arguments to create a ReadingGlossary.
     * @example
     * // Create one ReadingGlossary
     * const ReadingGlossary = await prisma.readingGlossary.create({
     *   data: {
     *     // ... data to create a ReadingGlossary
     *   }
     * })
     *
     */
    create<T extends ReadingGlossaryCreateArgs>(args: Prisma.SelectSubset<T, ReadingGlossaryCreateArgs<ExtArgs>>): Prisma.Prisma__ReadingGlossaryClient<runtime.Types.Result.GetResult<Prisma.$ReadingGlossaryPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    /**
     * Create many ReadingGlossaries.
     * @param {ReadingGlossaryCreateManyArgs} args - Arguments to create many ReadingGlossaries.
     * @example
     * // Create many ReadingGlossaries
     * const readingGlossary = await prisma.readingGlossary.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *
     */
    createMany<T extends ReadingGlossaryCreateManyArgs>(args?: Prisma.SelectSubset<T, ReadingGlossaryCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    /**
     * Create many ReadingGlossaries and returns the data saved in the database.
     * @param {ReadingGlossaryCreateManyAndReturnArgs} args - Arguments to create many ReadingGlossaries.
     * @example
     * // Create many ReadingGlossaries
     * const readingGlossary = await prisma.readingGlossary.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *
     * // Create many ReadingGlossaries and only return the `readingId`
     * const readingGlossaryWithReadingIdOnly = await prisma.readingGlossary.createManyAndReturn({
     *   select: { readingId: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     *
     */
    createManyAndReturn<T extends ReadingGlossaryCreateManyAndReturnArgs>(args?: Prisma.SelectSubset<T, ReadingGlossaryCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$ReadingGlossaryPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>;
    /**
     * Delete a ReadingGlossary.
     * @param {ReadingGlossaryDeleteArgs} args - Arguments to delete one ReadingGlossary.
     * @example
     * // Delete one ReadingGlossary
     * const ReadingGlossary = await prisma.readingGlossary.delete({
     *   where: {
     *     // ... filter to delete one ReadingGlossary
     *   }
     * })
     *
     */
    delete<T extends ReadingGlossaryDeleteArgs>(args: Prisma.SelectSubset<T, ReadingGlossaryDeleteArgs<ExtArgs>>): Prisma.Prisma__ReadingGlossaryClient<runtime.Types.Result.GetResult<Prisma.$ReadingGlossaryPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    /**
     * Update one ReadingGlossary.
     * @param {ReadingGlossaryUpdateArgs} args - Arguments to update one ReadingGlossary.
     * @example
     * // Update one ReadingGlossary
     * const readingGlossary = await prisma.readingGlossary.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     *
     */
    update<T extends ReadingGlossaryUpdateArgs>(args: Prisma.SelectSubset<T, ReadingGlossaryUpdateArgs<ExtArgs>>): Prisma.Prisma__ReadingGlossaryClient<runtime.Types.Result.GetResult<Prisma.$ReadingGlossaryPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    /**
     * Delete zero or more ReadingGlossaries.
     * @param {ReadingGlossaryDeleteManyArgs} args - Arguments to filter ReadingGlossaries to delete.
     * @example
     * // Delete a few ReadingGlossaries
     * const { count } = await prisma.readingGlossary.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     *
     */
    deleteMany<T extends ReadingGlossaryDeleteManyArgs>(args?: Prisma.SelectSubset<T, ReadingGlossaryDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    /**
     * Update zero or more ReadingGlossaries.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ReadingGlossaryUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many ReadingGlossaries
     * const readingGlossary = await prisma.readingGlossary.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     *
     */
    updateMany<T extends ReadingGlossaryUpdateManyArgs>(args: Prisma.SelectSubset<T, ReadingGlossaryUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    /**
     * Update zero or more ReadingGlossaries and returns the data updated in the database.
     * @param {ReadingGlossaryUpdateManyAndReturnArgs} args - Arguments to update many ReadingGlossaries.
     * @example
     * // Update many ReadingGlossaries
     * const readingGlossary = await prisma.readingGlossary.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *
     * // Update zero or more ReadingGlossaries and only return the `readingId`
     * const readingGlossaryWithReadingIdOnly = await prisma.readingGlossary.updateManyAndReturn({
     *   select: { readingId: true },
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
    updateManyAndReturn<T extends ReadingGlossaryUpdateManyAndReturnArgs>(args: Prisma.SelectSubset<T, ReadingGlossaryUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$ReadingGlossaryPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>;
    /**
     * Create or update one ReadingGlossary.
     * @param {ReadingGlossaryUpsertArgs} args - Arguments to update or create a ReadingGlossary.
     * @example
     * // Update or create a ReadingGlossary
     * const readingGlossary = await prisma.readingGlossary.upsert({
     *   create: {
     *     // ... data to create a ReadingGlossary
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the ReadingGlossary we want to update
     *   }
     * })
     */
    upsert<T extends ReadingGlossaryUpsertArgs>(args: Prisma.SelectSubset<T, ReadingGlossaryUpsertArgs<ExtArgs>>): Prisma.Prisma__ReadingGlossaryClient<runtime.Types.Result.GetResult<Prisma.$ReadingGlossaryPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    /**
     * Count the number of ReadingGlossaries.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ReadingGlossaryCountArgs} args - Arguments to filter ReadingGlossaries to count.
     * @example
     * // Count the number of ReadingGlossaries
     * const count = await prisma.readingGlossary.count({
     *   where: {
     *     // ... the filter for the ReadingGlossaries we want to count
     *   }
     * })
    **/
    count<T extends ReadingGlossaryCountArgs>(args?: Prisma.Subset<T, ReadingGlossaryCountArgs>): Prisma.PrismaPromise<T extends runtime.Types.Utils.Record<'select', any> ? T['select'] extends true ? number : Prisma.GetScalarType<T['select'], ReadingGlossaryCountAggregateOutputType> : number>;
    /**
     * Allows you to perform aggregations operations on a ReadingGlossary.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ReadingGlossaryAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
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
    aggregate<T extends ReadingGlossaryAggregateArgs>(args: Prisma.Subset<T, ReadingGlossaryAggregateArgs>): Prisma.PrismaPromise<GetReadingGlossaryAggregateType<T>>;
    /**
     * Group by ReadingGlossary.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ReadingGlossaryGroupByArgs} args - Group by arguments.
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
    groupBy<T extends ReadingGlossaryGroupByArgs, HasSelectOrTake extends Prisma.Or<Prisma.Extends<'skip', Prisma.Keys<T>>, Prisma.Extends<'take', Prisma.Keys<T>>>, OrderByArg extends Prisma.True extends HasSelectOrTake ? {
        orderBy: ReadingGlossaryGroupByArgs['orderBy'];
    } : {
        orderBy?: ReadingGlossaryGroupByArgs['orderBy'];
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
    }[OrderFields]>(args: Prisma.SubsetIntersection<T, ReadingGlossaryGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetReadingGlossaryGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>;
    /**
     * Fields of the ReadingGlossary model
     */
    readonly fields: ReadingGlossaryFieldRefs;
}
/**
 * The delegate class that acts as a "Promise-like" for ReadingGlossary.
 * Why is this prefixed with `Prisma__`?
 * Because we want to prevent naming conflicts as mentioned in
 * https://github.com/prisma/prisma-client-js/issues/707
 */
export interface Prisma__ReadingGlossaryClient<T, Null = never, ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise";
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
 * Fields of the ReadingGlossary model
 */
export interface ReadingGlossaryFieldRefs {
    readonly readingId: Prisma.FieldRef<"ReadingGlossary", 'String'>;
    readonly nativeLanguage: Prisma.FieldRef<"ReadingGlossary", 'String'>;
    readonly entries: Prisma.FieldRef<"ReadingGlossary", 'Json'>;
    readonly createdAt: Prisma.FieldRef<"ReadingGlossary", 'DateTime'>;
}
/**
 * ReadingGlossary findUnique
 */
export type ReadingGlossaryFindUniqueArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ReadingGlossary
     */
    select?: Prisma.ReadingGlossarySelect<ExtArgs> | null;
    /**
     * Omit specific fields from the ReadingGlossary
     */
    omit?: Prisma.ReadingGlossaryOmit<ExtArgs> | null;
    /**
     * Filter, which ReadingGlossary to fetch.
     */
    where: Prisma.ReadingGlossaryWhereUniqueInput;
};
/**
 * ReadingGlossary findUniqueOrThrow
 */
export type ReadingGlossaryFindUniqueOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ReadingGlossary
     */
    select?: Prisma.ReadingGlossarySelect<ExtArgs> | null;
    /**
     * Omit specific fields from the ReadingGlossary
     */
    omit?: Prisma.ReadingGlossaryOmit<ExtArgs> | null;
    /**
     * Filter, which ReadingGlossary to fetch.
     */
    where: Prisma.ReadingGlossaryWhereUniqueInput;
};
/**
 * ReadingGlossary findFirst
 */
export type ReadingGlossaryFindFirstArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ReadingGlossary
     */
    select?: Prisma.ReadingGlossarySelect<ExtArgs> | null;
    /**
     * Omit specific fields from the ReadingGlossary
     */
    omit?: Prisma.ReadingGlossaryOmit<ExtArgs> | null;
    /**
     * Filter, which ReadingGlossary to fetch.
     */
    where?: Prisma.ReadingGlossaryWhereInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     *
     * Determine the order of ReadingGlossaries to fetch.
     */
    orderBy?: Prisma.ReadingGlossaryOrderByWithRelationInput | Prisma.ReadingGlossaryOrderByWithRelationInput[];
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     *
     * Sets the position for searching for ReadingGlossaries.
     */
    cursor?: Prisma.ReadingGlossaryWhereUniqueInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Take `±n` ReadingGlossaries from the position of the cursor.
     */
    take?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Skip the first `n` ReadingGlossaries.
     */
    skip?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     *
     * Filter by unique combinations of ReadingGlossaries.
     */
    distinct?: Prisma.ReadingGlossaryScalarFieldEnum | Prisma.ReadingGlossaryScalarFieldEnum[];
};
/**
 * ReadingGlossary findFirstOrThrow
 */
export type ReadingGlossaryFindFirstOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ReadingGlossary
     */
    select?: Prisma.ReadingGlossarySelect<ExtArgs> | null;
    /**
     * Omit specific fields from the ReadingGlossary
     */
    omit?: Prisma.ReadingGlossaryOmit<ExtArgs> | null;
    /**
     * Filter, which ReadingGlossary to fetch.
     */
    where?: Prisma.ReadingGlossaryWhereInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     *
     * Determine the order of ReadingGlossaries to fetch.
     */
    orderBy?: Prisma.ReadingGlossaryOrderByWithRelationInput | Prisma.ReadingGlossaryOrderByWithRelationInput[];
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     *
     * Sets the position for searching for ReadingGlossaries.
     */
    cursor?: Prisma.ReadingGlossaryWhereUniqueInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Take `±n` ReadingGlossaries from the position of the cursor.
     */
    take?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Skip the first `n` ReadingGlossaries.
     */
    skip?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     *
     * Filter by unique combinations of ReadingGlossaries.
     */
    distinct?: Prisma.ReadingGlossaryScalarFieldEnum | Prisma.ReadingGlossaryScalarFieldEnum[];
};
/**
 * ReadingGlossary findMany
 */
export type ReadingGlossaryFindManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ReadingGlossary
     */
    select?: Prisma.ReadingGlossarySelect<ExtArgs> | null;
    /**
     * Omit specific fields from the ReadingGlossary
     */
    omit?: Prisma.ReadingGlossaryOmit<ExtArgs> | null;
    /**
     * Filter, which ReadingGlossaries to fetch.
     */
    where?: Prisma.ReadingGlossaryWhereInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     *
     * Determine the order of ReadingGlossaries to fetch.
     */
    orderBy?: Prisma.ReadingGlossaryOrderByWithRelationInput | Prisma.ReadingGlossaryOrderByWithRelationInput[];
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     *
     * Sets the position for listing ReadingGlossaries.
     */
    cursor?: Prisma.ReadingGlossaryWhereUniqueInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Take `±n` ReadingGlossaries from the position of the cursor.
     */
    take?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Skip the first `n` ReadingGlossaries.
     */
    skip?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     *
     * Filter by unique combinations of ReadingGlossaries.
     */
    distinct?: Prisma.ReadingGlossaryScalarFieldEnum | Prisma.ReadingGlossaryScalarFieldEnum[];
};
/**
 * ReadingGlossary create
 */
export type ReadingGlossaryCreateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ReadingGlossary
     */
    select?: Prisma.ReadingGlossarySelect<ExtArgs> | null;
    /**
     * Omit specific fields from the ReadingGlossary
     */
    omit?: Prisma.ReadingGlossaryOmit<ExtArgs> | null;
    /**
     * The data needed to create a ReadingGlossary.
     */
    data: Prisma.XOR<Prisma.ReadingGlossaryCreateInput, Prisma.ReadingGlossaryUncheckedCreateInput>;
};
/**
 * ReadingGlossary createMany
 */
export type ReadingGlossaryCreateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * The data used to create many ReadingGlossaries.
     */
    data: Prisma.ReadingGlossaryCreateManyInput | Prisma.ReadingGlossaryCreateManyInput[];
    skipDuplicates?: boolean;
};
/**
 * ReadingGlossary createManyAndReturn
 */
export type ReadingGlossaryCreateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ReadingGlossary
     */
    select?: Prisma.ReadingGlossarySelectCreateManyAndReturn<ExtArgs> | null;
    /**
     * Omit specific fields from the ReadingGlossary
     */
    omit?: Prisma.ReadingGlossaryOmit<ExtArgs> | null;
    /**
     * The data used to create many ReadingGlossaries.
     */
    data: Prisma.ReadingGlossaryCreateManyInput | Prisma.ReadingGlossaryCreateManyInput[];
    skipDuplicates?: boolean;
};
/**
 * ReadingGlossary update
 */
export type ReadingGlossaryUpdateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ReadingGlossary
     */
    select?: Prisma.ReadingGlossarySelect<ExtArgs> | null;
    /**
     * Omit specific fields from the ReadingGlossary
     */
    omit?: Prisma.ReadingGlossaryOmit<ExtArgs> | null;
    /**
     * The data needed to update a ReadingGlossary.
     */
    data: Prisma.XOR<Prisma.ReadingGlossaryUpdateInput, Prisma.ReadingGlossaryUncheckedUpdateInput>;
    /**
     * Choose, which ReadingGlossary to update.
     */
    where: Prisma.ReadingGlossaryWhereUniqueInput;
};
/**
 * ReadingGlossary updateMany
 */
export type ReadingGlossaryUpdateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * The data used to update ReadingGlossaries.
     */
    data: Prisma.XOR<Prisma.ReadingGlossaryUpdateManyMutationInput, Prisma.ReadingGlossaryUncheckedUpdateManyInput>;
    /**
     * Filter which ReadingGlossaries to update
     */
    where?: Prisma.ReadingGlossaryWhereInput;
    /**
     * Limit how many ReadingGlossaries to update.
     */
    limit?: number;
};
/**
 * ReadingGlossary updateManyAndReturn
 */
export type ReadingGlossaryUpdateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ReadingGlossary
     */
    select?: Prisma.ReadingGlossarySelectUpdateManyAndReturn<ExtArgs> | null;
    /**
     * Omit specific fields from the ReadingGlossary
     */
    omit?: Prisma.ReadingGlossaryOmit<ExtArgs> | null;
    /**
     * The data used to update ReadingGlossaries.
     */
    data: Prisma.XOR<Prisma.ReadingGlossaryUpdateManyMutationInput, Prisma.ReadingGlossaryUncheckedUpdateManyInput>;
    /**
     * Filter which ReadingGlossaries to update
     */
    where?: Prisma.ReadingGlossaryWhereInput;
    /**
     * Limit how many ReadingGlossaries to update.
     */
    limit?: number;
};
/**
 * ReadingGlossary upsert
 */
export type ReadingGlossaryUpsertArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ReadingGlossary
     */
    select?: Prisma.ReadingGlossarySelect<ExtArgs> | null;
    /**
     * Omit specific fields from the ReadingGlossary
     */
    omit?: Prisma.ReadingGlossaryOmit<ExtArgs> | null;
    /**
     * The filter to search for the ReadingGlossary to update in case it exists.
     */
    where: Prisma.ReadingGlossaryWhereUniqueInput;
    /**
     * In case the ReadingGlossary found by the `where` argument doesn't exist, create a new ReadingGlossary with this data.
     */
    create: Prisma.XOR<Prisma.ReadingGlossaryCreateInput, Prisma.ReadingGlossaryUncheckedCreateInput>;
    /**
     * In case the ReadingGlossary was found with the provided `where` argument, update it with this data.
     */
    update: Prisma.XOR<Prisma.ReadingGlossaryUpdateInput, Prisma.ReadingGlossaryUncheckedUpdateInput>;
};
/**
 * ReadingGlossary delete
 */
export type ReadingGlossaryDeleteArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ReadingGlossary
     */
    select?: Prisma.ReadingGlossarySelect<ExtArgs> | null;
    /**
     * Omit specific fields from the ReadingGlossary
     */
    omit?: Prisma.ReadingGlossaryOmit<ExtArgs> | null;
    /**
     * Filter which ReadingGlossary to delete.
     */
    where: Prisma.ReadingGlossaryWhereUniqueInput;
};
/**
 * ReadingGlossary deleteMany
 */
export type ReadingGlossaryDeleteManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Filter which ReadingGlossaries to delete
     */
    where?: Prisma.ReadingGlossaryWhereInput;
    /**
     * Limit how many ReadingGlossaries to delete.
     */
    limit?: number;
};
/**
 * ReadingGlossary without action
 */
export type ReadingGlossaryDefaultArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ReadingGlossary
     */
    select?: Prisma.ReadingGlossarySelect<ExtArgs> | null;
    /**
     * Omit specific fields from the ReadingGlossary
     */
    omit?: Prisma.ReadingGlossaryOmit<ExtArgs> | null;
};
//# sourceMappingURL=ReadingGlossary.d.ts.map