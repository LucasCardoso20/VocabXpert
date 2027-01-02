import type * as runtime from "@prisma/client/runtime/client";
import type * as Prisma from "../internal/prismaNamespace.js";
/**
 * Model ReadingTranslation
 *
 */
export type ReadingTranslationModel = runtime.Types.Result.DefaultSelection<Prisma.$ReadingTranslationPayload>;
export type AggregateReadingTranslation = {
    _count: ReadingTranslationCountAggregateOutputType | null;
    _min: ReadingTranslationMinAggregateOutputType | null;
    _max: ReadingTranslationMaxAggregateOutputType | null;
};
export type ReadingTranslationMinAggregateOutputType = {
    readingId: string | null;
    nativeLanguage: string | null;
    createdAt: Date | null;
};
export type ReadingTranslationMaxAggregateOutputType = {
    readingId: string | null;
    nativeLanguage: string | null;
    createdAt: Date | null;
};
export type ReadingTranslationCountAggregateOutputType = {
    readingId: number;
    nativeLanguage: number;
    sentences: number;
    createdAt: number;
    _all: number;
};
export type ReadingTranslationMinAggregateInputType = {
    readingId?: true;
    nativeLanguage?: true;
    createdAt?: true;
};
export type ReadingTranslationMaxAggregateInputType = {
    readingId?: true;
    nativeLanguage?: true;
    createdAt?: true;
};
export type ReadingTranslationCountAggregateInputType = {
    readingId?: true;
    nativeLanguage?: true;
    sentences?: true;
    createdAt?: true;
    _all?: true;
};
export type ReadingTranslationAggregateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Filter which ReadingTranslation to aggregate.
     */
    where?: Prisma.ReadingTranslationWhereInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     *
     * Determine the order of ReadingTranslations to fetch.
     */
    orderBy?: Prisma.ReadingTranslationOrderByWithRelationInput | Prisma.ReadingTranslationOrderByWithRelationInput[];
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     *
     * Sets the start position
     */
    cursor?: Prisma.ReadingTranslationWhereUniqueInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Take `±n` ReadingTranslations from the position of the cursor.
     */
    take?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Skip the first `n` ReadingTranslations.
     */
    skip?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     *
     * Count returned ReadingTranslations
    **/
    _count?: true | ReadingTranslationCountAggregateInputType;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     *
     * Select which fields to find the minimum value
    **/
    _min?: ReadingTranslationMinAggregateInputType;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     *
     * Select which fields to find the maximum value
    **/
    _max?: ReadingTranslationMaxAggregateInputType;
};
export type GetReadingTranslationAggregateType<T extends ReadingTranslationAggregateArgs> = {
    [P in keyof T & keyof AggregateReadingTranslation]: P extends '_count' | 'count' ? T[P] extends true ? number : Prisma.GetScalarType<T[P], AggregateReadingTranslation[P]> : Prisma.GetScalarType<T[P], AggregateReadingTranslation[P]>;
};
export type ReadingTranslationGroupByArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.ReadingTranslationWhereInput;
    orderBy?: Prisma.ReadingTranslationOrderByWithAggregationInput | Prisma.ReadingTranslationOrderByWithAggregationInput[];
    by: Prisma.ReadingTranslationScalarFieldEnum[] | Prisma.ReadingTranslationScalarFieldEnum;
    having?: Prisma.ReadingTranslationScalarWhereWithAggregatesInput;
    take?: number;
    skip?: number;
    _count?: ReadingTranslationCountAggregateInputType | true;
    _min?: ReadingTranslationMinAggregateInputType;
    _max?: ReadingTranslationMaxAggregateInputType;
};
export type ReadingTranslationGroupByOutputType = {
    readingId: string;
    nativeLanguage: string;
    sentences: string[];
    createdAt: Date;
    _count: ReadingTranslationCountAggregateOutputType | null;
    _min: ReadingTranslationMinAggregateOutputType | null;
    _max: ReadingTranslationMaxAggregateOutputType | null;
};
export type GetReadingTranslationGroupByPayload<T extends ReadingTranslationGroupByArgs> = Prisma.PrismaPromise<Array<Prisma.PickEnumerable<ReadingTranslationGroupByOutputType, T['by']> & {
    [P in ((keyof T) & (keyof ReadingTranslationGroupByOutputType))]: P extends '_count' ? T[P] extends boolean ? number : Prisma.GetScalarType<T[P], ReadingTranslationGroupByOutputType[P]> : Prisma.GetScalarType<T[P], ReadingTranslationGroupByOutputType[P]>;
}>>;
export type ReadingTranslationWhereInput = {
    AND?: Prisma.ReadingTranslationWhereInput | Prisma.ReadingTranslationWhereInput[];
    OR?: Prisma.ReadingTranslationWhereInput[];
    NOT?: Prisma.ReadingTranslationWhereInput | Prisma.ReadingTranslationWhereInput[];
    readingId?: Prisma.StringFilter<"ReadingTranslation"> | string;
    nativeLanguage?: Prisma.StringFilter<"ReadingTranslation"> | string;
    sentences?: Prisma.StringNullableListFilter<"ReadingTranslation">;
    createdAt?: Prisma.DateTimeFilter<"ReadingTranslation"> | Date | string;
};
export type ReadingTranslationOrderByWithRelationInput = {
    readingId?: Prisma.SortOrder;
    nativeLanguage?: Prisma.SortOrder;
    sentences?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
};
export type ReadingTranslationWhereUniqueInput = Prisma.AtLeast<{
    readingId_nativeLanguage?: Prisma.ReadingTranslationReadingIdNativeLanguageCompoundUniqueInput;
    AND?: Prisma.ReadingTranslationWhereInput | Prisma.ReadingTranslationWhereInput[];
    OR?: Prisma.ReadingTranslationWhereInput[];
    NOT?: Prisma.ReadingTranslationWhereInput | Prisma.ReadingTranslationWhereInput[];
    readingId?: Prisma.StringFilter<"ReadingTranslation"> | string;
    nativeLanguage?: Prisma.StringFilter<"ReadingTranslation"> | string;
    sentences?: Prisma.StringNullableListFilter<"ReadingTranslation">;
    createdAt?: Prisma.DateTimeFilter<"ReadingTranslation"> | Date | string;
}, "readingId_nativeLanguage">;
export type ReadingTranslationOrderByWithAggregationInput = {
    readingId?: Prisma.SortOrder;
    nativeLanguage?: Prisma.SortOrder;
    sentences?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    _count?: Prisma.ReadingTranslationCountOrderByAggregateInput;
    _max?: Prisma.ReadingTranslationMaxOrderByAggregateInput;
    _min?: Prisma.ReadingTranslationMinOrderByAggregateInput;
};
export type ReadingTranslationScalarWhereWithAggregatesInput = {
    AND?: Prisma.ReadingTranslationScalarWhereWithAggregatesInput | Prisma.ReadingTranslationScalarWhereWithAggregatesInput[];
    OR?: Prisma.ReadingTranslationScalarWhereWithAggregatesInput[];
    NOT?: Prisma.ReadingTranslationScalarWhereWithAggregatesInput | Prisma.ReadingTranslationScalarWhereWithAggregatesInput[];
    readingId?: Prisma.StringWithAggregatesFilter<"ReadingTranslation"> | string;
    nativeLanguage?: Prisma.StringWithAggregatesFilter<"ReadingTranslation"> | string;
    sentences?: Prisma.StringNullableListFilter<"ReadingTranslation">;
    createdAt?: Prisma.DateTimeWithAggregatesFilter<"ReadingTranslation"> | Date | string;
};
export type ReadingTranslationCreateInput = {
    readingId: string;
    nativeLanguage: string;
    sentences?: Prisma.ReadingTranslationCreatesentencesInput | string[];
    createdAt?: Date | string;
};
export type ReadingTranslationUncheckedCreateInput = {
    readingId: string;
    nativeLanguage: string;
    sentences?: Prisma.ReadingTranslationCreatesentencesInput | string[];
    createdAt?: Date | string;
};
export type ReadingTranslationUpdateInput = {
    readingId?: Prisma.StringFieldUpdateOperationsInput | string;
    nativeLanguage?: Prisma.StringFieldUpdateOperationsInput | string;
    sentences?: Prisma.ReadingTranslationUpdatesentencesInput | string[];
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type ReadingTranslationUncheckedUpdateInput = {
    readingId?: Prisma.StringFieldUpdateOperationsInput | string;
    nativeLanguage?: Prisma.StringFieldUpdateOperationsInput | string;
    sentences?: Prisma.ReadingTranslationUpdatesentencesInput | string[];
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type ReadingTranslationCreateManyInput = {
    readingId: string;
    nativeLanguage: string;
    sentences?: Prisma.ReadingTranslationCreatesentencesInput | string[];
    createdAt?: Date | string;
};
export type ReadingTranslationUpdateManyMutationInput = {
    readingId?: Prisma.StringFieldUpdateOperationsInput | string;
    nativeLanguage?: Prisma.StringFieldUpdateOperationsInput | string;
    sentences?: Prisma.ReadingTranslationUpdatesentencesInput | string[];
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type ReadingTranslationUncheckedUpdateManyInput = {
    readingId?: Prisma.StringFieldUpdateOperationsInput | string;
    nativeLanguage?: Prisma.StringFieldUpdateOperationsInput | string;
    sentences?: Prisma.ReadingTranslationUpdatesentencesInput | string[];
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type ReadingTranslationReadingIdNativeLanguageCompoundUniqueInput = {
    readingId: string;
    nativeLanguage: string;
};
export type ReadingTranslationCountOrderByAggregateInput = {
    readingId?: Prisma.SortOrder;
    nativeLanguage?: Prisma.SortOrder;
    sentences?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
};
export type ReadingTranslationMaxOrderByAggregateInput = {
    readingId?: Prisma.SortOrder;
    nativeLanguage?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
};
export type ReadingTranslationMinOrderByAggregateInput = {
    readingId?: Prisma.SortOrder;
    nativeLanguage?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
};
export type ReadingTranslationCreatesentencesInput = {
    set: string[];
};
export type ReadingTranslationUpdatesentencesInput = {
    set?: string[];
    push?: string | string[];
};
export type ReadingTranslationSelect<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    readingId?: boolean;
    nativeLanguage?: boolean;
    sentences?: boolean;
    createdAt?: boolean;
}, ExtArgs["result"]["readingTranslation"]>;
export type ReadingTranslationSelectCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    readingId?: boolean;
    nativeLanguage?: boolean;
    sentences?: boolean;
    createdAt?: boolean;
}, ExtArgs["result"]["readingTranslation"]>;
export type ReadingTranslationSelectUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    readingId?: boolean;
    nativeLanguage?: boolean;
    sentences?: boolean;
    createdAt?: boolean;
}, ExtArgs["result"]["readingTranslation"]>;
export type ReadingTranslationSelectScalar = {
    readingId?: boolean;
    nativeLanguage?: boolean;
    sentences?: boolean;
    createdAt?: boolean;
};
export type ReadingTranslationOmit<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetOmit<"readingId" | "nativeLanguage" | "sentences" | "createdAt", ExtArgs["result"]["readingTranslation"]>;
export type $ReadingTranslationPayload<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    name: "ReadingTranslation";
    objects: {};
    scalars: runtime.Types.Extensions.GetPayloadResult<{
        readingId: string;
        nativeLanguage: string;
        sentences: string[];
        createdAt: Date;
    }, ExtArgs["result"]["readingTranslation"]>;
    composites: {};
};
export type ReadingTranslationGetPayload<S extends boolean | null | undefined | ReadingTranslationDefaultArgs> = runtime.Types.Result.GetResult<Prisma.$ReadingTranslationPayload, S>;
export type ReadingTranslationCountArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = Omit<ReadingTranslationFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
    select?: ReadingTranslationCountAggregateInputType | true;
};
export interface ReadingTranslationDelegate<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: {
        types: Prisma.TypeMap<ExtArgs>['model']['ReadingTranslation'];
        meta: {
            name: 'ReadingTranslation';
        };
    };
    /**
     * Find zero or one ReadingTranslation that matches the filter.
     * @param {ReadingTranslationFindUniqueArgs} args - Arguments to find a ReadingTranslation
     * @example
     * // Get one ReadingTranslation
     * const readingTranslation = await prisma.readingTranslation.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends ReadingTranslationFindUniqueArgs>(args: Prisma.SelectSubset<T, ReadingTranslationFindUniqueArgs<ExtArgs>>): Prisma.Prisma__ReadingTranslationClient<runtime.Types.Result.GetResult<Prisma.$ReadingTranslationPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    /**
     * Find one ReadingTranslation that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {ReadingTranslationFindUniqueOrThrowArgs} args - Arguments to find a ReadingTranslation
     * @example
     * // Get one ReadingTranslation
     * const readingTranslation = await prisma.readingTranslation.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends ReadingTranslationFindUniqueOrThrowArgs>(args: Prisma.SelectSubset<T, ReadingTranslationFindUniqueOrThrowArgs<ExtArgs>>): Prisma.Prisma__ReadingTranslationClient<runtime.Types.Result.GetResult<Prisma.$ReadingTranslationPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    /**
     * Find the first ReadingTranslation that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ReadingTranslationFindFirstArgs} args - Arguments to find a ReadingTranslation
     * @example
     * // Get one ReadingTranslation
     * const readingTranslation = await prisma.readingTranslation.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends ReadingTranslationFindFirstArgs>(args?: Prisma.SelectSubset<T, ReadingTranslationFindFirstArgs<ExtArgs>>): Prisma.Prisma__ReadingTranslationClient<runtime.Types.Result.GetResult<Prisma.$ReadingTranslationPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    /**
     * Find the first ReadingTranslation that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ReadingTranslationFindFirstOrThrowArgs} args - Arguments to find a ReadingTranslation
     * @example
     * // Get one ReadingTranslation
     * const readingTranslation = await prisma.readingTranslation.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends ReadingTranslationFindFirstOrThrowArgs>(args?: Prisma.SelectSubset<T, ReadingTranslationFindFirstOrThrowArgs<ExtArgs>>): Prisma.Prisma__ReadingTranslationClient<runtime.Types.Result.GetResult<Prisma.$ReadingTranslationPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    /**
     * Find zero or more ReadingTranslations that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ReadingTranslationFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all ReadingTranslations
     * const readingTranslations = await prisma.readingTranslation.findMany()
     *
     * // Get first 10 ReadingTranslations
     * const readingTranslations = await prisma.readingTranslation.findMany({ take: 10 })
     *
     * // Only select the `readingId`
     * const readingTranslationWithReadingIdOnly = await prisma.readingTranslation.findMany({ select: { readingId: true } })
     *
     */
    findMany<T extends ReadingTranslationFindManyArgs>(args?: Prisma.SelectSubset<T, ReadingTranslationFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$ReadingTranslationPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>;
    /**
     * Create a ReadingTranslation.
     * @param {ReadingTranslationCreateArgs} args - Arguments to create a ReadingTranslation.
     * @example
     * // Create one ReadingTranslation
     * const ReadingTranslation = await prisma.readingTranslation.create({
     *   data: {
     *     // ... data to create a ReadingTranslation
     *   }
     * })
     *
     */
    create<T extends ReadingTranslationCreateArgs>(args: Prisma.SelectSubset<T, ReadingTranslationCreateArgs<ExtArgs>>): Prisma.Prisma__ReadingTranslationClient<runtime.Types.Result.GetResult<Prisma.$ReadingTranslationPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    /**
     * Create many ReadingTranslations.
     * @param {ReadingTranslationCreateManyArgs} args - Arguments to create many ReadingTranslations.
     * @example
     * // Create many ReadingTranslations
     * const readingTranslation = await prisma.readingTranslation.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *
     */
    createMany<T extends ReadingTranslationCreateManyArgs>(args?: Prisma.SelectSubset<T, ReadingTranslationCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    /**
     * Create many ReadingTranslations and returns the data saved in the database.
     * @param {ReadingTranslationCreateManyAndReturnArgs} args - Arguments to create many ReadingTranslations.
     * @example
     * // Create many ReadingTranslations
     * const readingTranslation = await prisma.readingTranslation.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *
     * // Create many ReadingTranslations and only return the `readingId`
     * const readingTranslationWithReadingIdOnly = await prisma.readingTranslation.createManyAndReturn({
     *   select: { readingId: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     *
     */
    createManyAndReturn<T extends ReadingTranslationCreateManyAndReturnArgs>(args?: Prisma.SelectSubset<T, ReadingTranslationCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$ReadingTranslationPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>;
    /**
     * Delete a ReadingTranslation.
     * @param {ReadingTranslationDeleteArgs} args - Arguments to delete one ReadingTranslation.
     * @example
     * // Delete one ReadingTranslation
     * const ReadingTranslation = await prisma.readingTranslation.delete({
     *   where: {
     *     // ... filter to delete one ReadingTranslation
     *   }
     * })
     *
     */
    delete<T extends ReadingTranslationDeleteArgs>(args: Prisma.SelectSubset<T, ReadingTranslationDeleteArgs<ExtArgs>>): Prisma.Prisma__ReadingTranslationClient<runtime.Types.Result.GetResult<Prisma.$ReadingTranslationPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    /**
     * Update one ReadingTranslation.
     * @param {ReadingTranslationUpdateArgs} args - Arguments to update one ReadingTranslation.
     * @example
     * // Update one ReadingTranslation
     * const readingTranslation = await prisma.readingTranslation.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     *
     */
    update<T extends ReadingTranslationUpdateArgs>(args: Prisma.SelectSubset<T, ReadingTranslationUpdateArgs<ExtArgs>>): Prisma.Prisma__ReadingTranslationClient<runtime.Types.Result.GetResult<Prisma.$ReadingTranslationPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    /**
     * Delete zero or more ReadingTranslations.
     * @param {ReadingTranslationDeleteManyArgs} args - Arguments to filter ReadingTranslations to delete.
     * @example
     * // Delete a few ReadingTranslations
     * const { count } = await prisma.readingTranslation.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     *
     */
    deleteMany<T extends ReadingTranslationDeleteManyArgs>(args?: Prisma.SelectSubset<T, ReadingTranslationDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    /**
     * Update zero or more ReadingTranslations.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ReadingTranslationUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many ReadingTranslations
     * const readingTranslation = await prisma.readingTranslation.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     *
     */
    updateMany<T extends ReadingTranslationUpdateManyArgs>(args: Prisma.SelectSubset<T, ReadingTranslationUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    /**
     * Update zero or more ReadingTranslations and returns the data updated in the database.
     * @param {ReadingTranslationUpdateManyAndReturnArgs} args - Arguments to update many ReadingTranslations.
     * @example
     * // Update many ReadingTranslations
     * const readingTranslation = await prisma.readingTranslation.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *
     * // Update zero or more ReadingTranslations and only return the `readingId`
     * const readingTranslationWithReadingIdOnly = await prisma.readingTranslation.updateManyAndReturn({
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
    updateManyAndReturn<T extends ReadingTranslationUpdateManyAndReturnArgs>(args: Prisma.SelectSubset<T, ReadingTranslationUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$ReadingTranslationPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>;
    /**
     * Create or update one ReadingTranslation.
     * @param {ReadingTranslationUpsertArgs} args - Arguments to update or create a ReadingTranslation.
     * @example
     * // Update or create a ReadingTranslation
     * const readingTranslation = await prisma.readingTranslation.upsert({
     *   create: {
     *     // ... data to create a ReadingTranslation
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the ReadingTranslation we want to update
     *   }
     * })
     */
    upsert<T extends ReadingTranslationUpsertArgs>(args: Prisma.SelectSubset<T, ReadingTranslationUpsertArgs<ExtArgs>>): Prisma.Prisma__ReadingTranslationClient<runtime.Types.Result.GetResult<Prisma.$ReadingTranslationPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    /**
     * Count the number of ReadingTranslations.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ReadingTranslationCountArgs} args - Arguments to filter ReadingTranslations to count.
     * @example
     * // Count the number of ReadingTranslations
     * const count = await prisma.readingTranslation.count({
     *   where: {
     *     // ... the filter for the ReadingTranslations we want to count
     *   }
     * })
    **/
    count<T extends ReadingTranslationCountArgs>(args?: Prisma.Subset<T, ReadingTranslationCountArgs>): Prisma.PrismaPromise<T extends runtime.Types.Utils.Record<'select', any> ? T['select'] extends true ? number : Prisma.GetScalarType<T['select'], ReadingTranslationCountAggregateOutputType> : number>;
    /**
     * Allows you to perform aggregations operations on a ReadingTranslation.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ReadingTranslationAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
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
    aggregate<T extends ReadingTranslationAggregateArgs>(args: Prisma.Subset<T, ReadingTranslationAggregateArgs>): Prisma.PrismaPromise<GetReadingTranslationAggregateType<T>>;
    /**
     * Group by ReadingTranslation.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ReadingTranslationGroupByArgs} args - Group by arguments.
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
    groupBy<T extends ReadingTranslationGroupByArgs, HasSelectOrTake extends Prisma.Or<Prisma.Extends<'skip', Prisma.Keys<T>>, Prisma.Extends<'take', Prisma.Keys<T>>>, OrderByArg extends Prisma.True extends HasSelectOrTake ? {
        orderBy: ReadingTranslationGroupByArgs['orderBy'];
    } : {
        orderBy?: ReadingTranslationGroupByArgs['orderBy'];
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
    }[OrderFields]>(args: Prisma.SubsetIntersection<T, ReadingTranslationGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetReadingTranslationGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>;
    /**
     * Fields of the ReadingTranslation model
     */
    readonly fields: ReadingTranslationFieldRefs;
}
/**
 * The delegate class that acts as a "Promise-like" for ReadingTranslation.
 * Why is this prefixed with `Prisma__`?
 * Because we want to prevent naming conflicts as mentioned in
 * https://github.com/prisma/prisma-client-js/issues/707
 */
export interface Prisma__ReadingTranslationClient<T, Null = never, ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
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
 * Fields of the ReadingTranslation model
 */
export interface ReadingTranslationFieldRefs {
    readonly readingId: Prisma.FieldRef<"ReadingTranslation", 'String'>;
    readonly nativeLanguage: Prisma.FieldRef<"ReadingTranslation", 'String'>;
    readonly sentences: Prisma.FieldRef<"ReadingTranslation", 'String[]'>;
    readonly createdAt: Prisma.FieldRef<"ReadingTranslation", 'DateTime'>;
}
/**
 * ReadingTranslation findUnique
 */
export type ReadingTranslationFindUniqueArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ReadingTranslation
     */
    select?: Prisma.ReadingTranslationSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the ReadingTranslation
     */
    omit?: Prisma.ReadingTranslationOmit<ExtArgs> | null;
    /**
     * Filter, which ReadingTranslation to fetch.
     */
    where: Prisma.ReadingTranslationWhereUniqueInput;
};
/**
 * ReadingTranslation findUniqueOrThrow
 */
export type ReadingTranslationFindUniqueOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ReadingTranslation
     */
    select?: Prisma.ReadingTranslationSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the ReadingTranslation
     */
    omit?: Prisma.ReadingTranslationOmit<ExtArgs> | null;
    /**
     * Filter, which ReadingTranslation to fetch.
     */
    where: Prisma.ReadingTranslationWhereUniqueInput;
};
/**
 * ReadingTranslation findFirst
 */
export type ReadingTranslationFindFirstArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ReadingTranslation
     */
    select?: Prisma.ReadingTranslationSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the ReadingTranslation
     */
    omit?: Prisma.ReadingTranslationOmit<ExtArgs> | null;
    /**
     * Filter, which ReadingTranslation to fetch.
     */
    where?: Prisma.ReadingTranslationWhereInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     *
     * Determine the order of ReadingTranslations to fetch.
     */
    orderBy?: Prisma.ReadingTranslationOrderByWithRelationInput | Prisma.ReadingTranslationOrderByWithRelationInput[];
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     *
     * Sets the position for searching for ReadingTranslations.
     */
    cursor?: Prisma.ReadingTranslationWhereUniqueInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Take `±n` ReadingTranslations from the position of the cursor.
     */
    take?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Skip the first `n` ReadingTranslations.
     */
    skip?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     *
     * Filter by unique combinations of ReadingTranslations.
     */
    distinct?: Prisma.ReadingTranslationScalarFieldEnum | Prisma.ReadingTranslationScalarFieldEnum[];
};
/**
 * ReadingTranslation findFirstOrThrow
 */
export type ReadingTranslationFindFirstOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ReadingTranslation
     */
    select?: Prisma.ReadingTranslationSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the ReadingTranslation
     */
    omit?: Prisma.ReadingTranslationOmit<ExtArgs> | null;
    /**
     * Filter, which ReadingTranslation to fetch.
     */
    where?: Prisma.ReadingTranslationWhereInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     *
     * Determine the order of ReadingTranslations to fetch.
     */
    orderBy?: Prisma.ReadingTranslationOrderByWithRelationInput | Prisma.ReadingTranslationOrderByWithRelationInput[];
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     *
     * Sets the position for searching for ReadingTranslations.
     */
    cursor?: Prisma.ReadingTranslationWhereUniqueInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Take `±n` ReadingTranslations from the position of the cursor.
     */
    take?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Skip the first `n` ReadingTranslations.
     */
    skip?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     *
     * Filter by unique combinations of ReadingTranslations.
     */
    distinct?: Prisma.ReadingTranslationScalarFieldEnum | Prisma.ReadingTranslationScalarFieldEnum[];
};
/**
 * ReadingTranslation findMany
 */
export type ReadingTranslationFindManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ReadingTranslation
     */
    select?: Prisma.ReadingTranslationSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the ReadingTranslation
     */
    omit?: Prisma.ReadingTranslationOmit<ExtArgs> | null;
    /**
     * Filter, which ReadingTranslations to fetch.
     */
    where?: Prisma.ReadingTranslationWhereInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     *
     * Determine the order of ReadingTranslations to fetch.
     */
    orderBy?: Prisma.ReadingTranslationOrderByWithRelationInput | Prisma.ReadingTranslationOrderByWithRelationInput[];
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     *
     * Sets the position for listing ReadingTranslations.
     */
    cursor?: Prisma.ReadingTranslationWhereUniqueInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Take `±n` ReadingTranslations from the position of the cursor.
     */
    take?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Skip the first `n` ReadingTranslations.
     */
    skip?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     *
     * Filter by unique combinations of ReadingTranslations.
     */
    distinct?: Prisma.ReadingTranslationScalarFieldEnum | Prisma.ReadingTranslationScalarFieldEnum[];
};
/**
 * ReadingTranslation create
 */
export type ReadingTranslationCreateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ReadingTranslation
     */
    select?: Prisma.ReadingTranslationSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the ReadingTranslation
     */
    omit?: Prisma.ReadingTranslationOmit<ExtArgs> | null;
    /**
     * The data needed to create a ReadingTranslation.
     */
    data: Prisma.XOR<Prisma.ReadingTranslationCreateInput, Prisma.ReadingTranslationUncheckedCreateInput>;
};
/**
 * ReadingTranslation createMany
 */
export type ReadingTranslationCreateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * The data used to create many ReadingTranslations.
     */
    data: Prisma.ReadingTranslationCreateManyInput | Prisma.ReadingTranslationCreateManyInput[];
    skipDuplicates?: boolean;
};
/**
 * ReadingTranslation createManyAndReturn
 */
export type ReadingTranslationCreateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ReadingTranslation
     */
    select?: Prisma.ReadingTranslationSelectCreateManyAndReturn<ExtArgs> | null;
    /**
     * Omit specific fields from the ReadingTranslation
     */
    omit?: Prisma.ReadingTranslationOmit<ExtArgs> | null;
    /**
     * The data used to create many ReadingTranslations.
     */
    data: Prisma.ReadingTranslationCreateManyInput | Prisma.ReadingTranslationCreateManyInput[];
    skipDuplicates?: boolean;
};
/**
 * ReadingTranslation update
 */
export type ReadingTranslationUpdateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ReadingTranslation
     */
    select?: Prisma.ReadingTranslationSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the ReadingTranslation
     */
    omit?: Prisma.ReadingTranslationOmit<ExtArgs> | null;
    /**
     * The data needed to update a ReadingTranslation.
     */
    data: Prisma.XOR<Prisma.ReadingTranslationUpdateInput, Prisma.ReadingTranslationUncheckedUpdateInput>;
    /**
     * Choose, which ReadingTranslation to update.
     */
    where: Prisma.ReadingTranslationWhereUniqueInput;
};
/**
 * ReadingTranslation updateMany
 */
export type ReadingTranslationUpdateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * The data used to update ReadingTranslations.
     */
    data: Prisma.XOR<Prisma.ReadingTranslationUpdateManyMutationInput, Prisma.ReadingTranslationUncheckedUpdateManyInput>;
    /**
     * Filter which ReadingTranslations to update
     */
    where?: Prisma.ReadingTranslationWhereInput;
    /**
     * Limit how many ReadingTranslations to update.
     */
    limit?: number;
};
/**
 * ReadingTranslation updateManyAndReturn
 */
export type ReadingTranslationUpdateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ReadingTranslation
     */
    select?: Prisma.ReadingTranslationSelectUpdateManyAndReturn<ExtArgs> | null;
    /**
     * Omit specific fields from the ReadingTranslation
     */
    omit?: Prisma.ReadingTranslationOmit<ExtArgs> | null;
    /**
     * The data used to update ReadingTranslations.
     */
    data: Prisma.XOR<Prisma.ReadingTranslationUpdateManyMutationInput, Prisma.ReadingTranslationUncheckedUpdateManyInput>;
    /**
     * Filter which ReadingTranslations to update
     */
    where?: Prisma.ReadingTranslationWhereInput;
    /**
     * Limit how many ReadingTranslations to update.
     */
    limit?: number;
};
/**
 * ReadingTranslation upsert
 */
export type ReadingTranslationUpsertArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ReadingTranslation
     */
    select?: Prisma.ReadingTranslationSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the ReadingTranslation
     */
    omit?: Prisma.ReadingTranslationOmit<ExtArgs> | null;
    /**
     * The filter to search for the ReadingTranslation to update in case it exists.
     */
    where: Prisma.ReadingTranslationWhereUniqueInput;
    /**
     * In case the ReadingTranslation found by the `where` argument doesn't exist, create a new ReadingTranslation with this data.
     */
    create: Prisma.XOR<Prisma.ReadingTranslationCreateInput, Prisma.ReadingTranslationUncheckedCreateInput>;
    /**
     * In case the ReadingTranslation was found with the provided `where` argument, update it with this data.
     */
    update: Prisma.XOR<Prisma.ReadingTranslationUpdateInput, Prisma.ReadingTranslationUncheckedUpdateInput>;
};
/**
 * ReadingTranslation delete
 */
export type ReadingTranslationDeleteArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ReadingTranslation
     */
    select?: Prisma.ReadingTranslationSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the ReadingTranslation
     */
    omit?: Prisma.ReadingTranslationOmit<ExtArgs> | null;
    /**
     * Filter which ReadingTranslation to delete.
     */
    where: Prisma.ReadingTranslationWhereUniqueInput;
};
/**
 * ReadingTranslation deleteMany
 */
export type ReadingTranslationDeleteManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Filter which ReadingTranslations to delete
     */
    where?: Prisma.ReadingTranslationWhereInput;
    /**
     * Limit how many ReadingTranslations to delete.
     */
    limit?: number;
};
/**
 * ReadingTranslation without action
 */
export type ReadingTranslationDefaultArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ReadingTranslation
     */
    select?: Prisma.ReadingTranslationSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the ReadingTranslation
     */
    omit?: Prisma.ReadingTranslationOmit<ExtArgs> | null;
};
//# sourceMappingURL=ReadingTranslation.d.ts.map