import type * as runtime from "@prisma/client/runtime/client";
import type * as $Enums from "../enums.js";
import type * as Prisma from "../internal/prismaNamespace.js";
/**
 * Model ReadingText
 *
 */
export type ReadingTextModel = runtime.Types.Result.DefaultSelection<Prisma.$ReadingTextPayload>;
export type AggregateReadingText = {
    _count: ReadingTextCountAggregateOutputType | null;
    _min: ReadingTextMinAggregateOutputType | null;
    _max: ReadingTextMaxAggregateOutputType | null;
};
export type ReadingTextMinAggregateOutputType = {
    id: string | null;
    language: string | null;
    level: $Enums.TargetLevel | null;
    interest: string | null;
    title: string | null;
    createdAt: Date | null;
};
export type ReadingTextMaxAggregateOutputType = {
    id: string | null;
    language: string | null;
    level: $Enums.TargetLevel | null;
    interest: string | null;
    title: string | null;
    createdAt: Date | null;
};
export type ReadingTextCountAggregateOutputType = {
    id: number;
    language: number;
    level: number;
    interest: number;
    title: number;
    paragraphs: number;
    questions: number;
    createdAt: number;
    _all: number;
};
export type ReadingTextMinAggregateInputType = {
    id?: true;
    language?: true;
    level?: true;
    interest?: true;
    title?: true;
    createdAt?: true;
};
export type ReadingTextMaxAggregateInputType = {
    id?: true;
    language?: true;
    level?: true;
    interest?: true;
    title?: true;
    createdAt?: true;
};
export type ReadingTextCountAggregateInputType = {
    id?: true;
    language?: true;
    level?: true;
    interest?: true;
    title?: true;
    paragraphs?: true;
    questions?: true;
    createdAt?: true;
    _all?: true;
};
export type ReadingTextAggregateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Filter which ReadingText to aggregate.
     */
    where?: Prisma.ReadingTextWhereInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     *
     * Determine the order of ReadingTexts to fetch.
     */
    orderBy?: Prisma.ReadingTextOrderByWithRelationInput | Prisma.ReadingTextOrderByWithRelationInput[];
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     *
     * Sets the start position
     */
    cursor?: Prisma.ReadingTextWhereUniqueInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Take `±n` ReadingTexts from the position of the cursor.
     */
    take?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Skip the first `n` ReadingTexts.
     */
    skip?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     *
     * Count returned ReadingTexts
    **/
    _count?: true | ReadingTextCountAggregateInputType;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     *
     * Select which fields to find the minimum value
    **/
    _min?: ReadingTextMinAggregateInputType;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     *
     * Select which fields to find the maximum value
    **/
    _max?: ReadingTextMaxAggregateInputType;
};
export type GetReadingTextAggregateType<T extends ReadingTextAggregateArgs> = {
    [P in keyof T & keyof AggregateReadingText]: P extends '_count' | 'count' ? T[P] extends true ? number : Prisma.GetScalarType<T[P], AggregateReadingText[P]> : Prisma.GetScalarType<T[P], AggregateReadingText[P]>;
};
export type ReadingTextGroupByArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    where?: Prisma.ReadingTextWhereInput;
    orderBy?: Prisma.ReadingTextOrderByWithAggregationInput | Prisma.ReadingTextOrderByWithAggregationInput[];
    by: Prisma.ReadingTextScalarFieldEnum[] | Prisma.ReadingTextScalarFieldEnum;
    having?: Prisma.ReadingTextScalarWhereWithAggregatesInput;
    take?: number;
    skip?: number;
    _count?: ReadingTextCountAggregateInputType | true;
    _min?: ReadingTextMinAggregateInputType;
    _max?: ReadingTextMaxAggregateInputType;
};
export type ReadingTextGroupByOutputType = {
    id: string;
    language: string;
    level: $Enums.TargetLevel;
    interest: string;
    title: string;
    paragraphs: runtime.JsonValue;
    questions: runtime.JsonValue;
    createdAt: Date;
    _count: ReadingTextCountAggregateOutputType | null;
    _min: ReadingTextMinAggregateOutputType | null;
    _max: ReadingTextMaxAggregateOutputType | null;
};
export type GetReadingTextGroupByPayload<T extends ReadingTextGroupByArgs> = Prisma.PrismaPromise<Array<Prisma.PickEnumerable<ReadingTextGroupByOutputType, T['by']> & {
    [P in ((keyof T) & (keyof ReadingTextGroupByOutputType))]: P extends '_count' ? T[P] extends boolean ? number : Prisma.GetScalarType<T[P], ReadingTextGroupByOutputType[P]> : Prisma.GetScalarType<T[P], ReadingTextGroupByOutputType[P]>;
}>>;
export type ReadingTextWhereInput = {
    AND?: Prisma.ReadingTextWhereInput | Prisma.ReadingTextWhereInput[];
    OR?: Prisma.ReadingTextWhereInput[];
    NOT?: Prisma.ReadingTextWhereInput | Prisma.ReadingTextWhereInput[];
    id?: Prisma.StringFilter<"ReadingText"> | string;
    language?: Prisma.StringFilter<"ReadingText"> | string;
    level?: Prisma.EnumTargetLevelFilter<"ReadingText"> | $Enums.TargetLevel;
    interest?: Prisma.StringFilter<"ReadingText"> | string;
    title?: Prisma.StringFilter<"ReadingText"> | string;
    paragraphs?: Prisma.JsonFilter<"ReadingText">;
    questions?: Prisma.JsonFilter<"ReadingText">;
    createdAt?: Prisma.DateTimeFilter<"ReadingText"> | Date | string;
};
export type ReadingTextOrderByWithRelationInput = {
    id?: Prisma.SortOrder;
    language?: Prisma.SortOrder;
    level?: Prisma.SortOrder;
    interest?: Prisma.SortOrder;
    title?: Prisma.SortOrder;
    paragraphs?: Prisma.SortOrder;
    questions?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
};
export type ReadingTextWhereUniqueInput = Prisma.AtLeast<{
    id?: string;
    AND?: Prisma.ReadingTextWhereInput | Prisma.ReadingTextWhereInput[];
    OR?: Prisma.ReadingTextWhereInput[];
    NOT?: Prisma.ReadingTextWhereInput | Prisma.ReadingTextWhereInput[];
    language?: Prisma.StringFilter<"ReadingText"> | string;
    level?: Prisma.EnumTargetLevelFilter<"ReadingText"> | $Enums.TargetLevel;
    interest?: Prisma.StringFilter<"ReadingText"> | string;
    title?: Prisma.StringFilter<"ReadingText"> | string;
    paragraphs?: Prisma.JsonFilter<"ReadingText">;
    questions?: Prisma.JsonFilter<"ReadingText">;
    createdAt?: Prisma.DateTimeFilter<"ReadingText"> | Date | string;
}, "id">;
export type ReadingTextOrderByWithAggregationInput = {
    id?: Prisma.SortOrder;
    language?: Prisma.SortOrder;
    level?: Prisma.SortOrder;
    interest?: Prisma.SortOrder;
    title?: Prisma.SortOrder;
    paragraphs?: Prisma.SortOrder;
    questions?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
    _count?: Prisma.ReadingTextCountOrderByAggregateInput;
    _max?: Prisma.ReadingTextMaxOrderByAggregateInput;
    _min?: Prisma.ReadingTextMinOrderByAggregateInput;
};
export type ReadingTextScalarWhereWithAggregatesInput = {
    AND?: Prisma.ReadingTextScalarWhereWithAggregatesInput | Prisma.ReadingTextScalarWhereWithAggregatesInput[];
    OR?: Prisma.ReadingTextScalarWhereWithAggregatesInput[];
    NOT?: Prisma.ReadingTextScalarWhereWithAggregatesInput | Prisma.ReadingTextScalarWhereWithAggregatesInput[];
    id?: Prisma.StringWithAggregatesFilter<"ReadingText"> | string;
    language?: Prisma.StringWithAggregatesFilter<"ReadingText"> | string;
    level?: Prisma.EnumTargetLevelWithAggregatesFilter<"ReadingText"> | $Enums.TargetLevel;
    interest?: Prisma.StringWithAggregatesFilter<"ReadingText"> | string;
    title?: Prisma.StringWithAggregatesFilter<"ReadingText"> | string;
    paragraphs?: Prisma.JsonWithAggregatesFilter<"ReadingText">;
    questions?: Prisma.JsonWithAggregatesFilter<"ReadingText">;
    createdAt?: Prisma.DateTimeWithAggregatesFilter<"ReadingText"> | Date | string;
};
export type ReadingTextCreateInput = {
    id?: string;
    language: string;
    level: $Enums.TargetLevel;
    interest: string;
    title: string;
    paragraphs: Prisma.JsonNullValueInput | runtime.InputJsonValue;
    questions: Prisma.JsonNullValueInput | runtime.InputJsonValue;
    createdAt?: Date | string;
};
export type ReadingTextUncheckedCreateInput = {
    id?: string;
    language: string;
    level: $Enums.TargetLevel;
    interest: string;
    title: string;
    paragraphs: Prisma.JsonNullValueInput | runtime.InputJsonValue;
    questions: Prisma.JsonNullValueInput | runtime.InputJsonValue;
    createdAt?: Date | string;
};
export type ReadingTextUpdateInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    language?: Prisma.StringFieldUpdateOperationsInput | string;
    level?: Prisma.EnumTargetLevelFieldUpdateOperationsInput | $Enums.TargetLevel;
    interest?: Prisma.StringFieldUpdateOperationsInput | string;
    title?: Prisma.StringFieldUpdateOperationsInput | string;
    paragraphs?: Prisma.JsonNullValueInput | runtime.InputJsonValue;
    questions?: Prisma.JsonNullValueInput | runtime.InputJsonValue;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type ReadingTextUncheckedUpdateInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    language?: Prisma.StringFieldUpdateOperationsInput | string;
    level?: Prisma.EnumTargetLevelFieldUpdateOperationsInput | $Enums.TargetLevel;
    interest?: Prisma.StringFieldUpdateOperationsInput | string;
    title?: Prisma.StringFieldUpdateOperationsInput | string;
    paragraphs?: Prisma.JsonNullValueInput | runtime.InputJsonValue;
    questions?: Prisma.JsonNullValueInput | runtime.InputJsonValue;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type ReadingTextCreateManyInput = {
    id?: string;
    language: string;
    level: $Enums.TargetLevel;
    interest: string;
    title: string;
    paragraphs: Prisma.JsonNullValueInput | runtime.InputJsonValue;
    questions: Prisma.JsonNullValueInput | runtime.InputJsonValue;
    createdAt?: Date | string;
};
export type ReadingTextUpdateManyMutationInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    language?: Prisma.StringFieldUpdateOperationsInput | string;
    level?: Prisma.EnumTargetLevelFieldUpdateOperationsInput | $Enums.TargetLevel;
    interest?: Prisma.StringFieldUpdateOperationsInput | string;
    title?: Prisma.StringFieldUpdateOperationsInput | string;
    paragraphs?: Prisma.JsonNullValueInput | runtime.InputJsonValue;
    questions?: Prisma.JsonNullValueInput | runtime.InputJsonValue;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type ReadingTextUncheckedUpdateManyInput = {
    id?: Prisma.StringFieldUpdateOperationsInput | string;
    language?: Prisma.StringFieldUpdateOperationsInput | string;
    level?: Prisma.EnumTargetLevelFieldUpdateOperationsInput | $Enums.TargetLevel;
    interest?: Prisma.StringFieldUpdateOperationsInput | string;
    title?: Prisma.StringFieldUpdateOperationsInput | string;
    paragraphs?: Prisma.JsonNullValueInput | runtime.InputJsonValue;
    questions?: Prisma.JsonNullValueInput | runtime.InputJsonValue;
    createdAt?: Prisma.DateTimeFieldUpdateOperationsInput | Date | string;
};
export type ReadingTextCountOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    language?: Prisma.SortOrder;
    level?: Prisma.SortOrder;
    interest?: Prisma.SortOrder;
    title?: Prisma.SortOrder;
    paragraphs?: Prisma.SortOrder;
    questions?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
};
export type ReadingTextMaxOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    language?: Prisma.SortOrder;
    level?: Prisma.SortOrder;
    interest?: Prisma.SortOrder;
    title?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
};
export type ReadingTextMinOrderByAggregateInput = {
    id?: Prisma.SortOrder;
    language?: Prisma.SortOrder;
    level?: Prisma.SortOrder;
    interest?: Prisma.SortOrder;
    title?: Prisma.SortOrder;
    createdAt?: Prisma.SortOrder;
};
export type ReadingTextSelect<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id?: boolean;
    language?: boolean;
    level?: boolean;
    interest?: boolean;
    title?: boolean;
    paragraphs?: boolean;
    questions?: boolean;
    createdAt?: boolean;
}, ExtArgs["result"]["readingText"]>;
export type ReadingTextSelectCreateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id?: boolean;
    language?: boolean;
    level?: boolean;
    interest?: boolean;
    title?: boolean;
    paragraphs?: boolean;
    questions?: boolean;
    createdAt?: boolean;
}, ExtArgs["result"]["readingText"]>;
export type ReadingTextSelectUpdateManyAndReturn<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetSelect<{
    id?: boolean;
    language?: boolean;
    level?: boolean;
    interest?: boolean;
    title?: boolean;
    paragraphs?: boolean;
    questions?: boolean;
    createdAt?: boolean;
}, ExtArgs["result"]["readingText"]>;
export type ReadingTextSelectScalar = {
    id?: boolean;
    language?: boolean;
    level?: boolean;
    interest?: boolean;
    title?: boolean;
    paragraphs?: boolean;
    questions?: boolean;
    createdAt?: boolean;
};
export type ReadingTextOmit<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = runtime.Types.Extensions.GetOmit<"id" | "language" | "level" | "interest" | "title" | "paragraphs" | "questions" | "createdAt", ExtArgs["result"]["readingText"]>;
export type $ReadingTextPayload<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    name: "ReadingText";
    objects: {};
    scalars: runtime.Types.Extensions.GetPayloadResult<{
        id: string;
        language: string;
        level: $Enums.TargetLevel;
        interest: string;
        title: string;
        paragraphs: runtime.JsonValue;
        questions: runtime.JsonValue;
        createdAt: Date;
    }, ExtArgs["result"]["readingText"]>;
    composites: {};
};
export type ReadingTextGetPayload<S extends boolean | null | undefined | ReadingTextDefaultArgs> = runtime.Types.Result.GetResult<Prisma.$ReadingTextPayload, S>;
export type ReadingTextCountArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = Omit<ReadingTextFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
    select?: ReadingTextCountAggregateInputType | true;
};
export interface ReadingTextDelegate<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: {
        types: Prisma.TypeMap<ExtArgs>['model']['ReadingText'];
        meta: {
            name: 'ReadingText';
        };
    };
    /**
     * Find zero or one ReadingText that matches the filter.
     * @param {ReadingTextFindUniqueArgs} args - Arguments to find a ReadingText
     * @example
     * // Get one ReadingText
     * const readingText = await prisma.readingText.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends ReadingTextFindUniqueArgs>(args: Prisma.SelectSubset<T, ReadingTextFindUniqueArgs<ExtArgs>>): Prisma.Prisma__ReadingTextClient<runtime.Types.Result.GetResult<Prisma.$ReadingTextPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    /**
     * Find one ReadingText that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {ReadingTextFindUniqueOrThrowArgs} args - Arguments to find a ReadingText
     * @example
     * // Get one ReadingText
     * const readingText = await prisma.readingText.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends ReadingTextFindUniqueOrThrowArgs>(args: Prisma.SelectSubset<T, ReadingTextFindUniqueOrThrowArgs<ExtArgs>>): Prisma.Prisma__ReadingTextClient<runtime.Types.Result.GetResult<Prisma.$ReadingTextPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    /**
     * Find the first ReadingText that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ReadingTextFindFirstArgs} args - Arguments to find a ReadingText
     * @example
     * // Get one ReadingText
     * const readingText = await prisma.readingText.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends ReadingTextFindFirstArgs>(args?: Prisma.SelectSubset<T, ReadingTextFindFirstArgs<ExtArgs>>): Prisma.Prisma__ReadingTextClient<runtime.Types.Result.GetResult<Prisma.$ReadingTextPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>;
    /**
     * Find the first ReadingText that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ReadingTextFindFirstOrThrowArgs} args - Arguments to find a ReadingText
     * @example
     * // Get one ReadingText
     * const readingText = await prisma.readingText.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends ReadingTextFindFirstOrThrowArgs>(args?: Prisma.SelectSubset<T, ReadingTextFindFirstOrThrowArgs<ExtArgs>>): Prisma.Prisma__ReadingTextClient<runtime.Types.Result.GetResult<Prisma.$ReadingTextPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    /**
     * Find zero or more ReadingTexts that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ReadingTextFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all ReadingTexts
     * const readingTexts = await prisma.readingText.findMany()
     *
     * // Get first 10 ReadingTexts
     * const readingTexts = await prisma.readingText.findMany({ take: 10 })
     *
     * // Only select the `id`
     * const readingTextWithIdOnly = await prisma.readingText.findMany({ select: { id: true } })
     *
     */
    findMany<T extends ReadingTextFindManyArgs>(args?: Prisma.SelectSubset<T, ReadingTextFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$ReadingTextPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>;
    /**
     * Create a ReadingText.
     * @param {ReadingTextCreateArgs} args - Arguments to create a ReadingText.
     * @example
     * // Create one ReadingText
     * const ReadingText = await prisma.readingText.create({
     *   data: {
     *     // ... data to create a ReadingText
     *   }
     * })
     *
     */
    create<T extends ReadingTextCreateArgs>(args: Prisma.SelectSubset<T, ReadingTextCreateArgs<ExtArgs>>): Prisma.Prisma__ReadingTextClient<runtime.Types.Result.GetResult<Prisma.$ReadingTextPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    /**
     * Create many ReadingTexts.
     * @param {ReadingTextCreateManyArgs} args - Arguments to create many ReadingTexts.
     * @example
     * // Create many ReadingTexts
     * const readingText = await prisma.readingText.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *
     */
    createMany<T extends ReadingTextCreateManyArgs>(args?: Prisma.SelectSubset<T, ReadingTextCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    /**
     * Create many ReadingTexts and returns the data saved in the database.
     * @param {ReadingTextCreateManyAndReturnArgs} args - Arguments to create many ReadingTexts.
     * @example
     * // Create many ReadingTexts
     * const readingText = await prisma.readingText.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *
     * // Create many ReadingTexts and only return the `id`
     * const readingTextWithIdOnly = await prisma.readingText.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     *
     */
    createManyAndReturn<T extends ReadingTextCreateManyAndReturnArgs>(args?: Prisma.SelectSubset<T, ReadingTextCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$ReadingTextPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>;
    /**
     * Delete a ReadingText.
     * @param {ReadingTextDeleteArgs} args - Arguments to delete one ReadingText.
     * @example
     * // Delete one ReadingText
     * const ReadingText = await prisma.readingText.delete({
     *   where: {
     *     // ... filter to delete one ReadingText
     *   }
     * })
     *
     */
    delete<T extends ReadingTextDeleteArgs>(args: Prisma.SelectSubset<T, ReadingTextDeleteArgs<ExtArgs>>): Prisma.Prisma__ReadingTextClient<runtime.Types.Result.GetResult<Prisma.$ReadingTextPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    /**
     * Update one ReadingText.
     * @param {ReadingTextUpdateArgs} args - Arguments to update one ReadingText.
     * @example
     * // Update one ReadingText
     * const readingText = await prisma.readingText.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     *
     */
    update<T extends ReadingTextUpdateArgs>(args: Prisma.SelectSubset<T, ReadingTextUpdateArgs<ExtArgs>>): Prisma.Prisma__ReadingTextClient<runtime.Types.Result.GetResult<Prisma.$ReadingTextPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    /**
     * Delete zero or more ReadingTexts.
     * @param {ReadingTextDeleteManyArgs} args - Arguments to filter ReadingTexts to delete.
     * @example
     * // Delete a few ReadingTexts
     * const { count } = await prisma.readingText.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     *
     */
    deleteMany<T extends ReadingTextDeleteManyArgs>(args?: Prisma.SelectSubset<T, ReadingTextDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    /**
     * Update zero or more ReadingTexts.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ReadingTextUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many ReadingTexts
     * const readingText = await prisma.readingText.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     *
     */
    updateMany<T extends ReadingTextUpdateManyArgs>(args: Prisma.SelectSubset<T, ReadingTextUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<Prisma.BatchPayload>;
    /**
     * Update zero or more ReadingTexts and returns the data updated in the database.
     * @param {ReadingTextUpdateManyAndReturnArgs} args - Arguments to update many ReadingTexts.
     * @example
     * // Update many ReadingTexts
     * const readingText = await prisma.readingText.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *
     * // Update zero or more ReadingTexts and only return the `id`
     * const readingTextWithIdOnly = await prisma.readingText.updateManyAndReturn({
     *   select: { id: true },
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
    updateManyAndReturn<T extends ReadingTextUpdateManyAndReturnArgs>(args: Prisma.SelectSubset<T, ReadingTextUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<runtime.Types.Result.GetResult<Prisma.$ReadingTextPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>;
    /**
     * Create or update one ReadingText.
     * @param {ReadingTextUpsertArgs} args - Arguments to update or create a ReadingText.
     * @example
     * // Update or create a ReadingText
     * const readingText = await prisma.readingText.upsert({
     *   create: {
     *     // ... data to create a ReadingText
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the ReadingText we want to update
     *   }
     * })
     */
    upsert<T extends ReadingTextUpsertArgs>(args: Prisma.SelectSubset<T, ReadingTextUpsertArgs<ExtArgs>>): Prisma.Prisma__ReadingTextClient<runtime.Types.Result.GetResult<Prisma.$ReadingTextPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>;
    /**
     * Count the number of ReadingTexts.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ReadingTextCountArgs} args - Arguments to filter ReadingTexts to count.
     * @example
     * // Count the number of ReadingTexts
     * const count = await prisma.readingText.count({
     *   where: {
     *     // ... the filter for the ReadingTexts we want to count
     *   }
     * })
    **/
    count<T extends ReadingTextCountArgs>(args?: Prisma.Subset<T, ReadingTextCountArgs>): Prisma.PrismaPromise<T extends runtime.Types.Utils.Record<'select', any> ? T['select'] extends true ? number : Prisma.GetScalarType<T['select'], ReadingTextCountAggregateOutputType> : number>;
    /**
     * Allows you to perform aggregations operations on a ReadingText.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ReadingTextAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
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
    aggregate<T extends ReadingTextAggregateArgs>(args: Prisma.Subset<T, ReadingTextAggregateArgs>): Prisma.PrismaPromise<GetReadingTextAggregateType<T>>;
    /**
     * Group by ReadingText.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ReadingTextGroupByArgs} args - Group by arguments.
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
    groupBy<T extends ReadingTextGroupByArgs, HasSelectOrTake extends Prisma.Or<Prisma.Extends<'skip', Prisma.Keys<T>>, Prisma.Extends<'take', Prisma.Keys<T>>>, OrderByArg extends Prisma.True extends HasSelectOrTake ? {
        orderBy: ReadingTextGroupByArgs['orderBy'];
    } : {
        orderBy?: ReadingTextGroupByArgs['orderBy'];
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
    }[OrderFields]>(args: Prisma.SubsetIntersection<T, ReadingTextGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetReadingTextGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>;
    /**
     * Fields of the ReadingText model
     */
    readonly fields: ReadingTextFieldRefs;
}
/**
 * The delegate class that acts as a "Promise-like" for ReadingText.
 * Why is this prefixed with `Prisma__`?
 * Because we want to prevent naming conflicts as mentioned in
 * https://github.com/prisma/prisma-client-js/issues/707
 */
export interface Prisma__ReadingTextClient<T, Null = never, ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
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
 * Fields of the ReadingText model
 */
export interface ReadingTextFieldRefs {
    readonly id: Prisma.FieldRef<"ReadingText", 'String'>;
    readonly language: Prisma.FieldRef<"ReadingText", 'String'>;
    readonly level: Prisma.FieldRef<"ReadingText", 'TargetLevel'>;
    readonly interest: Prisma.FieldRef<"ReadingText", 'String'>;
    readonly title: Prisma.FieldRef<"ReadingText", 'String'>;
    readonly paragraphs: Prisma.FieldRef<"ReadingText", 'Json'>;
    readonly questions: Prisma.FieldRef<"ReadingText", 'Json'>;
    readonly createdAt: Prisma.FieldRef<"ReadingText", 'DateTime'>;
}
/**
 * ReadingText findUnique
 */
export type ReadingTextFindUniqueArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ReadingText
     */
    select?: Prisma.ReadingTextSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the ReadingText
     */
    omit?: Prisma.ReadingTextOmit<ExtArgs> | null;
    /**
     * Filter, which ReadingText to fetch.
     */
    where: Prisma.ReadingTextWhereUniqueInput;
};
/**
 * ReadingText findUniqueOrThrow
 */
export type ReadingTextFindUniqueOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ReadingText
     */
    select?: Prisma.ReadingTextSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the ReadingText
     */
    omit?: Prisma.ReadingTextOmit<ExtArgs> | null;
    /**
     * Filter, which ReadingText to fetch.
     */
    where: Prisma.ReadingTextWhereUniqueInput;
};
/**
 * ReadingText findFirst
 */
export type ReadingTextFindFirstArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ReadingText
     */
    select?: Prisma.ReadingTextSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the ReadingText
     */
    omit?: Prisma.ReadingTextOmit<ExtArgs> | null;
    /**
     * Filter, which ReadingText to fetch.
     */
    where?: Prisma.ReadingTextWhereInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     *
     * Determine the order of ReadingTexts to fetch.
     */
    orderBy?: Prisma.ReadingTextOrderByWithRelationInput | Prisma.ReadingTextOrderByWithRelationInput[];
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     *
     * Sets the position for searching for ReadingTexts.
     */
    cursor?: Prisma.ReadingTextWhereUniqueInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Take `±n` ReadingTexts from the position of the cursor.
     */
    take?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Skip the first `n` ReadingTexts.
     */
    skip?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     *
     * Filter by unique combinations of ReadingTexts.
     */
    distinct?: Prisma.ReadingTextScalarFieldEnum | Prisma.ReadingTextScalarFieldEnum[];
};
/**
 * ReadingText findFirstOrThrow
 */
export type ReadingTextFindFirstOrThrowArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ReadingText
     */
    select?: Prisma.ReadingTextSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the ReadingText
     */
    omit?: Prisma.ReadingTextOmit<ExtArgs> | null;
    /**
     * Filter, which ReadingText to fetch.
     */
    where?: Prisma.ReadingTextWhereInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     *
     * Determine the order of ReadingTexts to fetch.
     */
    orderBy?: Prisma.ReadingTextOrderByWithRelationInput | Prisma.ReadingTextOrderByWithRelationInput[];
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     *
     * Sets the position for searching for ReadingTexts.
     */
    cursor?: Prisma.ReadingTextWhereUniqueInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Take `±n` ReadingTexts from the position of the cursor.
     */
    take?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Skip the first `n` ReadingTexts.
     */
    skip?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     *
     * Filter by unique combinations of ReadingTexts.
     */
    distinct?: Prisma.ReadingTextScalarFieldEnum | Prisma.ReadingTextScalarFieldEnum[];
};
/**
 * ReadingText findMany
 */
export type ReadingTextFindManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ReadingText
     */
    select?: Prisma.ReadingTextSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the ReadingText
     */
    omit?: Prisma.ReadingTextOmit<ExtArgs> | null;
    /**
     * Filter, which ReadingTexts to fetch.
     */
    where?: Prisma.ReadingTextWhereInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     *
     * Determine the order of ReadingTexts to fetch.
     */
    orderBy?: Prisma.ReadingTextOrderByWithRelationInput | Prisma.ReadingTextOrderByWithRelationInput[];
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     *
     * Sets the position for listing ReadingTexts.
     */
    cursor?: Prisma.ReadingTextWhereUniqueInput;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Take `±n` ReadingTexts from the position of the cursor.
     */
    take?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     *
     * Skip the first `n` ReadingTexts.
     */
    skip?: number;
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     *
     * Filter by unique combinations of ReadingTexts.
     */
    distinct?: Prisma.ReadingTextScalarFieldEnum | Prisma.ReadingTextScalarFieldEnum[];
};
/**
 * ReadingText create
 */
export type ReadingTextCreateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ReadingText
     */
    select?: Prisma.ReadingTextSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the ReadingText
     */
    omit?: Prisma.ReadingTextOmit<ExtArgs> | null;
    /**
     * The data needed to create a ReadingText.
     */
    data: Prisma.XOR<Prisma.ReadingTextCreateInput, Prisma.ReadingTextUncheckedCreateInput>;
};
/**
 * ReadingText createMany
 */
export type ReadingTextCreateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * The data used to create many ReadingTexts.
     */
    data: Prisma.ReadingTextCreateManyInput | Prisma.ReadingTextCreateManyInput[];
    skipDuplicates?: boolean;
};
/**
 * ReadingText createManyAndReturn
 */
export type ReadingTextCreateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ReadingText
     */
    select?: Prisma.ReadingTextSelectCreateManyAndReturn<ExtArgs> | null;
    /**
     * Omit specific fields from the ReadingText
     */
    omit?: Prisma.ReadingTextOmit<ExtArgs> | null;
    /**
     * The data used to create many ReadingTexts.
     */
    data: Prisma.ReadingTextCreateManyInput | Prisma.ReadingTextCreateManyInput[];
    skipDuplicates?: boolean;
};
/**
 * ReadingText update
 */
export type ReadingTextUpdateArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ReadingText
     */
    select?: Prisma.ReadingTextSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the ReadingText
     */
    omit?: Prisma.ReadingTextOmit<ExtArgs> | null;
    /**
     * The data needed to update a ReadingText.
     */
    data: Prisma.XOR<Prisma.ReadingTextUpdateInput, Prisma.ReadingTextUncheckedUpdateInput>;
    /**
     * Choose, which ReadingText to update.
     */
    where: Prisma.ReadingTextWhereUniqueInput;
};
/**
 * ReadingText updateMany
 */
export type ReadingTextUpdateManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * The data used to update ReadingTexts.
     */
    data: Prisma.XOR<Prisma.ReadingTextUpdateManyMutationInput, Prisma.ReadingTextUncheckedUpdateManyInput>;
    /**
     * Filter which ReadingTexts to update
     */
    where?: Prisma.ReadingTextWhereInput;
    /**
     * Limit how many ReadingTexts to update.
     */
    limit?: number;
};
/**
 * ReadingText updateManyAndReturn
 */
export type ReadingTextUpdateManyAndReturnArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ReadingText
     */
    select?: Prisma.ReadingTextSelectUpdateManyAndReturn<ExtArgs> | null;
    /**
     * Omit specific fields from the ReadingText
     */
    omit?: Prisma.ReadingTextOmit<ExtArgs> | null;
    /**
     * The data used to update ReadingTexts.
     */
    data: Prisma.XOR<Prisma.ReadingTextUpdateManyMutationInput, Prisma.ReadingTextUncheckedUpdateManyInput>;
    /**
     * Filter which ReadingTexts to update
     */
    where?: Prisma.ReadingTextWhereInput;
    /**
     * Limit how many ReadingTexts to update.
     */
    limit?: number;
};
/**
 * ReadingText upsert
 */
export type ReadingTextUpsertArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ReadingText
     */
    select?: Prisma.ReadingTextSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the ReadingText
     */
    omit?: Prisma.ReadingTextOmit<ExtArgs> | null;
    /**
     * The filter to search for the ReadingText to update in case it exists.
     */
    where: Prisma.ReadingTextWhereUniqueInput;
    /**
     * In case the ReadingText found by the `where` argument doesn't exist, create a new ReadingText with this data.
     */
    create: Prisma.XOR<Prisma.ReadingTextCreateInput, Prisma.ReadingTextUncheckedCreateInput>;
    /**
     * In case the ReadingText was found with the provided `where` argument, update it with this data.
     */
    update: Prisma.XOR<Prisma.ReadingTextUpdateInput, Prisma.ReadingTextUncheckedUpdateInput>;
};
/**
 * ReadingText delete
 */
export type ReadingTextDeleteArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ReadingText
     */
    select?: Prisma.ReadingTextSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the ReadingText
     */
    omit?: Prisma.ReadingTextOmit<ExtArgs> | null;
    /**
     * Filter which ReadingText to delete.
     */
    where: Prisma.ReadingTextWhereUniqueInput;
};
/**
 * ReadingText deleteMany
 */
export type ReadingTextDeleteManyArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Filter which ReadingTexts to delete
     */
    where?: Prisma.ReadingTextWhereInput;
    /**
     * Limit how many ReadingTexts to delete.
     */
    limit?: number;
};
/**
 * ReadingText without action
 */
export type ReadingTextDefaultArgs<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the ReadingText
     */
    select?: Prisma.ReadingTextSelect<ExtArgs> | null;
    /**
     * Omit specific fields from the ReadingText
     */
    omit?: Prisma.ReadingTextOmit<ExtArgs> | null;
};
//# sourceMappingURL=ReadingText.d.ts.map