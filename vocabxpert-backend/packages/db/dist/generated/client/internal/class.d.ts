import * as runtime from "@prisma/client/runtime/client";
import type * as Prisma from "./prismaNamespace.js";
export type LogOptions<ClientOptions extends Prisma.PrismaClientOptions> = 'log' extends keyof ClientOptions ? ClientOptions['log'] extends Array<Prisma.LogLevel | Prisma.LogDefinition> ? Prisma.GetEvents<ClientOptions['log']> : never : never;
export interface PrismaClientConstructor {
    /**
   * ## Prisma Client
   *
   * Type-safe database client for TypeScript
   * @example
   * ```
   * const prisma = new PrismaClient({
   *   adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL })
   * })
   * // Fetch zero or more Users
   * const users = await prisma.user.findMany()
   * ```
   *
   * Read more in our [docs](https://pris.ly/d/client).
   */
    new <Options extends Prisma.PrismaClientOptions = Prisma.PrismaClientOptions, LogOpts extends LogOptions<Options> = LogOptions<Options>, OmitOpts extends Prisma.PrismaClientOptions['omit'] = Options extends {
        omit: infer U;
    } ? U : Prisma.PrismaClientOptions['omit'], ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs>(options: Prisma.Subset<Options, Prisma.PrismaClientOptions>): PrismaClient<LogOpts, OmitOpts, ExtArgs>;
}
/**
 * ## Prisma Client
 *
 * Type-safe database client for TypeScript
 * @example
 * ```
 * const prisma = new PrismaClient({
 *   adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL })
 * })
 * // Fetch zero or more Users
 * const users = await prisma.user.findMany()
 * ```
 *
 * Read more in our [docs](https://pris.ly/d/client).
 */
export interface PrismaClient<in LogOpts extends Prisma.LogLevel = never, in out OmitOpts extends Prisma.PrismaClientOptions['omit'] = undefined, in out ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> {
    [K: symbol]: {
        types: Prisma.TypeMap<ExtArgs>['other'];
    };
    $on<V extends LogOpts>(eventType: V, callback: (event: V extends 'query' ? Prisma.QueryEvent : Prisma.LogEvent) => void): PrismaClient;
    /**
     * Connect with the database
     */
    $connect(): runtime.Types.Utils.JsPromise<void>;
    /**
     * Disconnect from the database
     */
    $disconnect(): runtime.Types.Utils.JsPromise<void>;
    /**
       * Executes a prepared raw query and returns the number of affected rows.
       * @example
       * ```
       * const result = await prisma.$executeRaw`UPDATE User SET cool = ${true} WHERE email = ${'user@email.com'};`
       * ```
       *
       * Read more in our [docs](https://pris.ly/d/raw-queries).
       */
    $executeRaw<T = unknown>(query: TemplateStringsArray | Prisma.Sql, ...values: any[]): Prisma.PrismaPromise<number>;
    /**
     * Executes a raw query and returns the number of affected rows.
     * Susceptible to SQL injections, see documentation.
     * @example
     * ```
     * const result = await prisma.$executeRawUnsafe('UPDATE User SET cool = $1 WHERE email = $2 ;', true, 'user@email.com')
     * ```
     *
     * Read more in our [docs](https://pris.ly/d/raw-queries).
     */
    $executeRawUnsafe<T = unknown>(query: string, ...values: any[]): Prisma.PrismaPromise<number>;
    /**
     * Performs a prepared raw query and returns the `SELECT` data.
     * @example
     * ```
     * const result = await prisma.$queryRaw`SELECT * FROM User WHERE id = ${1} OR email = ${'user@email.com'};`
     * ```
     *
     * Read more in our [docs](https://pris.ly/d/raw-queries).
     */
    $queryRaw<T = unknown>(query: TemplateStringsArray | Prisma.Sql, ...values: any[]): Prisma.PrismaPromise<T>;
    /**
     * Performs a raw query and returns the `SELECT` data.
     * Susceptible to SQL injections, see documentation.
     * @example
     * ```
     * const result = await prisma.$queryRawUnsafe('SELECT * FROM User WHERE id = $1 OR email = $2;', 1, 'user@email.com')
     * ```
     *
     * Read more in our [docs](https://pris.ly/d/raw-queries).
     */
    $queryRawUnsafe<T = unknown>(query: string, ...values: any[]): Prisma.PrismaPromise<T>;
    /**
     * Allows the running of a sequence of read/write operations that are guaranteed to either succeed or fail as a whole.
     * @example
     * ```
     * const [george, bob, alice] = await prisma.$transaction([
     *   prisma.user.create({ data: { name: 'George' } }),
     *   prisma.user.create({ data: { name: 'Bob' } }),
     *   prisma.user.create({ data: { name: 'Alice' } }),
     * ])
     * ```
     *
     * Read more in our [docs](https://www.prisma.io/docs/orm/prisma-client/queries/transactions).
     */
    $transaction<P extends Prisma.PrismaPromise<any>[]>(arg: [...P], options?: {
        maxWait?: number;
        timeout?: number;
        isolationLevel?: Prisma.TransactionIsolationLevel;
    }): runtime.Types.Utils.JsPromise<runtime.Types.Utils.UnwrapTuple<P>>;
    $transaction<R>(fn: (prisma: Omit<PrismaClient, runtime.ITXClientDenyList>) => runtime.Types.Utils.JsPromise<R>, options?: {
        maxWait?: number;
        timeout?: number;
        isolationLevel?: Prisma.TransactionIsolationLevel;
    }): runtime.Types.Utils.JsPromise<R>;
    $extends: runtime.Types.Extensions.ExtendsHook<"extends", Prisma.TypeMapCb<OmitOpts>, ExtArgs, runtime.Types.Utils.Call<Prisma.TypeMapCb<OmitOpts>, {
        extArgs: ExtArgs;
    }>>;
    /**
 * `prisma.user`: Exposes CRUD operations for the **User** model.
  * Example usage:
  * ```ts
  * // Fetch zero or more Users
  * const users = await prisma.user.findMany()
  * ```
  */
    get user(): Prisma.UserDelegate<ExtArgs, {
        omit: OmitOpts;
    }>;
    /**
     * `prisma.userLearningLanguage`: Exposes CRUD operations for the **UserLearningLanguage** model.
      * Example usage:
      * ```ts
      * // Fetch zero or more UserLearningLanguages
      * const userLearningLanguages = await prisma.userLearningLanguage.findMany()
      * ```
      */
    get userLearningLanguage(): Prisma.UserLearningLanguageDelegate<ExtArgs, {
        omit: OmitOpts;
    }>;
    /**
     * `prisma.interest`: Exposes CRUD operations for the **Interest** model.
      * Example usage:
      * ```ts
      * // Fetch zero or more Interests
      * const interests = await prisma.interest.findMany()
      * ```
      */
    get interest(): Prisma.InterestDelegate<ExtArgs, {
        omit: OmitOpts;
    }>;
    /**
     * `prisma.userInterest`: Exposes CRUD operations for the **UserInterest** model.
      * Example usage:
      * ```ts
      * // Fetch zero or more UserInterests
      * const userInterests = await prisma.userInterest.findMany()
      * ```
      */
    get userInterest(): Prisma.UserInterestDelegate<ExtArgs, {
        omit: OmitOpts;
    }>;
    /**
     * `prisma.vocabList`: Exposes CRUD operations for the **VocabList** model.
      * Example usage:
      * ```ts
      * // Fetch zero or more VocabLists
      * const vocabLists = await prisma.vocabList.findMany()
      * ```
      */
    get vocabList(): Prisma.VocabListDelegate<ExtArgs, {
        omit: OmitOpts;
    }>;
    /**
     * `prisma.vocab`: Exposes CRUD operations for the **Vocab** model.
      * Example usage:
      * ```ts
      * // Fetch zero or more Vocabs
      * const vocabs = await prisma.vocab.findMany()
      * ```
      */
    get vocab(): Prisma.VocabDelegate<ExtArgs, {
        omit: OmitOpts;
    }>;
    /**
     * `prisma.vocabExample`: Exposes CRUD operations for the **VocabExample** model.
      * Example usage:
      * ```ts
      * // Fetch zero or more VocabExamples
      * const vocabExamples = await prisma.vocabExample.findMany()
      * ```
      */
    get vocabExample(): Prisma.VocabExampleDelegate<ExtArgs, {
        omit: OmitOpts;
    }>;
    /**
     * `prisma.vocabNote`: Exposes CRUD operations for the **VocabNote** model.
      * Example usage:
      * ```ts
      * // Fetch zero or more VocabNotes
      * const vocabNotes = await prisma.vocabNote.findMany()
      * ```
      */
    get vocabNote(): Prisma.VocabNoteDelegate<ExtArgs, {
        omit: OmitOpts;
    }>;
    /**
     * `prisma.vocabReview`: Exposes CRUD operations for the **VocabReview** model.
      * Example usage:
      * ```ts
      * // Fetch zero or more VocabReviews
      * const vocabReviews = await prisma.vocabReview.findMany()
      * ```
      */
    get vocabReview(): Prisma.VocabReviewDelegate<ExtArgs, {
        omit: OmitOpts;
    }>;
    /**
     * `prisma.vocabProgress`: Exposes CRUD operations for the **VocabProgress** model.
      * Example usage:
      * ```ts
      * // Fetch zero or more VocabProgresses
      * const vocabProgresses = await prisma.vocabProgress.findMany()
      * ```
      */
    get vocabProgress(): Prisma.VocabProgressDelegate<ExtArgs, {
        omit: OmitOpts;
    }>;
    /**
     * `prisma.studySession`: Exposes CRUD operations for the **StudySession** model.
      * Example usage:
      * ```ts
      * // Fetch zero or more StudySessions
      * const studySessions = await prisma.studySession.findMany()
      * ```
      */
    get studySession(): Prisma.StudySessionDelegate<ExtArgs, {
        omit: OmitOpts;
    }>;
    /**
     * `prisma.studyExercise`: Exposes CRUD operations for the **StudyExercise** model.
      * Example usage:
      * ```ts
      * // Fetch zero or more StudyExercises
      * const studyExercises = await prisma.studyExercise.findMany()
      * ```
      */
    get studyExercise(): Prisma.StudyExerciseDelegate<ExtArgs, {
        omit: OmitOpts;
    }>;
    /**
     * `prisma.studyAttempt`: Exposes CRUD operations for the **StudyAttempt** model.
      * Example usage:
      * ```ts
      * // Fetch zero or more StudyAttempts
      * const studyAttempts = await prisma.studyAttempt.findMany()
      * ```
      */
    get studyAttempt(): Prisma.StudyAttemptDelegate<ExtArgs, {
        omit: OmitOpts;
    }>;
    /**
     * `prisma.readingText`: Exposes CRUD operations for the **ReadingText** model.
      * Example usage:
      * ```ts
      * // Fetch zero or more ReadingTexts
      * const readingTexts = await prisma.readingText.findMany()
      * ```
      */
    get readingText(): Prisma.ReadingTextDelegate<ExtArgs, {
        omit: OmitOpts;
    }>;
    /**
     * `prisma.readingGlossary`: Exposes CRUD operations for the **ReadingGlossary** model.
      * Example usage:
      * ```ts
      * // Fetch zero or more ReadingGlossaries
      * const readingGlossaries = await prisma.readingGlossary.findMany()
      * ```
      */
    get readingGlossary(): Prisma.ReadingGlossaryDelegate<ExtArgs, {
        omit: OmitOpts;
    }>;
    /**
     * `prisma.readingTranslation`: Exposes CRUD operations for the **ReadingTranslation** model.
      * Example usage:
      * ```ts
      * // Fetch zero or more ReadingTranslations
      * const readingTranslations = await prisma.readingTranslation.findMany()
      * ```
      */
    get readingTranslation(): Prisma.ReadingTranslationDelegate<ExtArgs, {
        omit: OmitOpts;
    }>;
    /**
     * `prisma.readText`: Exposes CRUD operations for the **ReadText** model.
      * Example usage:
      * ```ts
      * // Fetch zero or more ReadTexts
      * const readTexts = await prisma.readText.findMany()
      * ```
      */
    get readText(): Prisma.ReadTextDelegate<ExtArgs, {
        omit: OmitOpts;
    }>;
}
export declare function getPrismaClientClass(): PrismaClientConstructor;
//# sourceMappingURL=class.d.ts.map